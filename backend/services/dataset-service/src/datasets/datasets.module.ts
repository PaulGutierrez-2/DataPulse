import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { DatasetsController } from './datasets.controller';
import { DatasetsService } from './datasets.service';
import { Dataset, DatasetSchema } from './schemas/dataset.schema';
import { AuthClient } from '../integration/auth.client';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Dataset.name, schema: DatasetSchema }]),
        HttpModule,
    ],
    controllers: [DatasetsController],
    providers: [DatasetsService, AuthClient],
    exports: [DatasetsService],
})
export class DatasetsModule { }
