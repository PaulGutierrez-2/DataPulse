import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { Eureka } from 'eureka-js-client';
import { AppModule } from './app.module';

function sanitizeBasePath(basePath: string) {
    if (!basePath.startsWith('/')) {
        return `/${basePath}`;
    }
    return basePath.endsWith('/') ? basePath : `${basePath}/`;
}

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);
    const logger = new Logger('ApiGatewayBootstrap');

    const port = configService.get<number>('PORT') ?? 3000;
    const corsEnabled = configService.get<boolean>('CORS_ENABLED', true);
    const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');

    if (corsEnabled) {
        const allowedOrigin = corsOrigin === '*' ? true : corsOrigin.split(',').map((value) => value.trim());
        app.enableCors({ origin: allowedOrigin, credentials: true });
    }

    const serviceName = configService.get<string>('SERVICE_NAME', 'api-gateway');
    const serviceHost = configService.get<string>('SERVICE_HOST', 'api-gateway');
    const serviceIp = configService.get<string>('SERVICE_IP', '127.0.0.1');
    const eurekaHost = configService.get<string>('EUREKA_HOST', 'eureka-server');
    const eurekaPort = configService.get<number>('EUREKA_PORT', 8761);
    const eurekaBasePath = sanitizeBasePath(configService.get<string>('EUREKA_BASE_PATH', '/eureka'));

    const eurekaClient = new Eureka({
        instance: {
            app: serviceName.toUpperCase(),
            instanceId: `${serviceHost}:${port}`,
            hostName: serviceHost,
            ipAddr: serviceIp,
            port: {
                $: port,
                '@enabled': true,
            },
            vipAddress: serviceName,
            dataCenterInfo: {
                name: 'MyOwn',
                '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
            },
            statusPageUrl: `http://${serviceHost}:${port}/health`,
            healthCheckUrl: `http://${serviceHost}:${port}/health`,
        },
        eureka: {
            host: eurekaHost,
            port: eurekaPort,
            servicePath: `${eurekaBasePath}apps/`,
            maxRetries: 10,
            requestRetryDelay: 5000,
        },
    });

    await new Promise<void>((resolve, reject) => {
        eurekaClient.start((error) => {
            if (error) {
                logger.error('Failed to register API gateway with Eureka', error);
                reject(error);
                return;
            }
            logger.log('API gateway registered with Eureka');
            resolve();
        });
    });

    // Mapa de fallback para servicios cuando Eureka no tiene instancias disponibles
    const serviceFallbackUrls: Record<string, string> = {
        'auth-service': 'http://auth-service:3001',
        'dataset-service': 'http://dataset-service:3002',
    };

    const getServiceBaseUrl = (serviceId: string) => {
        const instances = eurekaClient.getInstancesByAppId(serviceId.toUpperCase());
        if (!instances?.length) {
            // Si no hay instancias en Eureka, usar fallback directo
            const fallbackUrl = serviceFallbackUrls[serviceId];
            if (fallbackUrl) {
                logger.error(`[FALLBACK] Service ${serviceId} not found in Eureka (found ${instances?.length ?? 0} instances), using fallback URL: ${fallbackUrl}`);
                return fallbackUrl;
            }
            throw new Error(`Service ${serviceId} has no available instances and no fallback URL configured`);
        }
        const instance = instances[Math.floor(Math.random() * instances.length)];
        const instancePort = instance.port?.$ ?? instance.port;
        // Forzar HTTP ya que los servicios no están configurados con SSL/TLS
        const scheme = 'http';
        const url = `${scheme}://${instance.hostName}:${instancePort}`;
        logger.log(`[EUREKA] Service ${serviceId} found in Eureka, using: ${url}`);
        return url;
    };

    const createProxy = (serviceId: string, pathPrefix: string) =>
        createProxyMiddleware({
            changeOrigin: true,
            // Restaurar el path completo ya que Express elimina el prefijo cuando usas server.use()
            pathRewrite: (path, req) => {
                // Express elimina el prefijo, así que necesitamos restaurarlo
                const fullPath = `${pathPrefix}${path}`;
                logger.log(`[${serviceId}] Path rewrite: ${path} -> ${fullPath}`);
                return fullPath;
            },
            router: (req) => {
                try {
                    const targetUrl = getServiceBaseUrl(serviceId);
                    logger.log(`[${serviceId}] Proxying ${req.method} ${req.url} to ${targetUrl}`);
                    return targetUrl;
                } catch (error) {
                    logger.error(`[${serviceId}] Error getting service URL:`, error);
                    const fallbackUrl = serviceFallbackUrls[serviceId];
                    if (fallbackUrl) {
                        logger.error(`[${serviceId}] Using fallback URL: ${fallbackUrl}`);
                        return fallbackUrl;
                    }
                    throw error;
                }
            },
            on: {
                error: (error, req, res) => {
                    const requestPath = (req as { originalUrl?: string; url?: string }).originalUrl ?? req.url ?? '';
                    logger.error(`Proxy error for ${serviceId} at ${requestPath}:`, error);
                    if ('writeHead' in res) {
                        const httpRes = res as { writeHead: Function; end: Function; headersSent?: boolean };
                        if (!httpRes.headersSent) {
                            httpRes.writeHead(502, { 'Content-Type': 'application/json' });
                            httpRes.end(
                                JSON.stringify({
                                    success: false,
                                    message: `Unable to reach ${serviceId}`,
                                    path: requestPath,
                                }),
                            );
                        }
                    } else {
                        res.end();
                    }
                },
                proxyReq: (proxyReq, req) => {
                    const url = req.url?.toString() ?? '';
                    const originalUrl = (req as { originalUrl?: string }).originalUrl ?? '';
                    const path = proxyReq.path ?? '';
                    const host = proxyReq.getHeader('host') ?? 'unknown';
                    logger.log(`[${serviceId}] Proxy request details - Original: ${originalUrl}, URL: ${url}, Path: ${path}, Host: ${host}`);
                },
            },
        });

    const server = app.getHttpAdapter().getInstance();
    server.disable('x-powered-by');
    server.set('trust proxy', true);

    server.use('/api/auth', createProxy('auth-service', '/api/auth'));
    server.use('/api/users', createProxy('auth-service', '/api/users'));
    server.use('/api/datasets', createProxy('dataset-service', '/api/datasets'));
    server.use('/api/dashboards', createProxy('dataset-service', '/api/dashboards'));

    await app.listen(port, '0.0.0.0');
    logger.log(`API gateway listening on http://localhost:${port}`);

    const shutdown = async () => {
        logger.log('Shutting down API gateway');
        await app.close();
        await new Promise<void>((resolve) => {
            eurekaClient.stop(() => resolve());
        });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

bootstrap().catch((error) => {
    const logger = new Logger('ApiGatewayBootstrap');
    logger.error('Fatal error during bootstrap', error);
    process.exit(1);
});
