import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { lastValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { UserDto } from './dto/user.dto';

@Injectable()
export class AuthClient {
    private readonly logger = new Logger(AuthClient.name);
    // Communicates with auth-service via Docker network
    private readonly authServiceUrl = 'http://auth-service:3001/api/users';

    constructor(private readonly httpService: HttpService) { }

    /**
     * Fetches user details from Auth Service via REST.
     * Equivalent to Feign Client method call.
     */
    async getUser(userId: string): Promise<UserDto> {
        this.logger.log(`Calling Auth Service to get user: ${userId}`);
        const url = `${this.authServiceUrl}/internal/${userId}`;

        // Using HttpService (Axios) to make the request
        const request$ = this.httpService.get<UserDto>(url).pipe(
            map(response => response.data)
        );

        return lastValueFrom(request$);
    }
}
