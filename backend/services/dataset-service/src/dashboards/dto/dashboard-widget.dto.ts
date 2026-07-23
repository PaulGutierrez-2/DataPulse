import { IsIn, IsNotEmpty, IsOptional, IsString, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { DashboardWidgetType } from '../interfaces/dashboard-widget.interface';

const widgetTypes: DashboardWidgetType[] = ['chart', 'kpi', 'table', 'text'];

class WidgetPositionDto {
    @IsNumber()
    @Type(() => Number)
    x!: number;

    @IsNumber()
    @Type(() => Number)
    y!: number;

    @IsNumber()
    @Type(() => Number)
    w!: number;

    @IsNumber()
    @Type(() => Number)
    h!: number;
}

export class DashboardWidgetDto {
    @IsString()
    @IsNotEmpty()
    id!: string;

    @IsString()
    @IsIn(widgetTypes)
    type!: DashboardWidgetType;

    @IsString()
    @IsNotEmpty()
    title!: string;

    @IsOptional()
    config?: Record<string, unknown>;

    @IsOptional()
    @ValidateNested()
    @Type(() => WidgetPositionDto)
    position?: WidgetPositionDto;
}
