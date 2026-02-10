import { AppDataSource } from "../config/database";
import { MeterReading } from "../entities/MeterReading";
import { VehicleReading } from "../entities/VehicleReading";
import { FleetMapping } from "../entities/FleetMapping";
import { Between } from "typeorm";

export class AnalyticsService {
    private meterRepo = AppDataSource.getRepository(MeterReading);
    private vehicleRepo = AppDataSource.getRepository(VehicleReading);
    private mappingRepo = AppDataSource.getRepository(FleetMapping);

    async getPerformance(vehicleId: string) {
        // 1. Find mapped Meter ID
        // Note: In a real app, we'd handle the case where mapping doesn't exist.
        // Here we'll try to find it, or assume a convention if not found (or throw).
        const mapping = await this.mappingRepo.findOne({ where: { vehicleId } });
        if (!mapping) {
            throw new Error("Vehicle not mapped to a Smart Meter");
        }
        const meterId = mapping.meterId;

        // 2. Time Window (Last 24 hours)
        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        // 3. Query Data (Efficiently using Indexes)
        // We assume readings are cumulative (as per "total energy... billed for").
        // So we need min and max values in the window.

        // Aggregation for Meter (AC)
        const meterStats = await this.meterRepo
            .createQueryBuilder("meter")
            .select("MIN(meter.kwhConsumedAc)", "minAc")
            .addSelect("MAX(meter.kwhConsumedAc)", "maxAc")
            .where("meter.meterId = :meterId", { meterId })
            .andWhere("meter.timestamp >= :yesterday", { yesterday })
            .getRawOne();

        // Aggregation for Vehicle (DC & Temp)
        const vehicleStats = await this.vehicleRepo
            .createQueryBuilder("vehicle")
            .select("MIN(vehicle.kwhDeliveredDc)", "minDc")
            .addSelect("MAX(vehicle.kwhDeliveredDc)", "maxDc")
            .addSelect("AVG(vehicle.batteryTemp)", "avgTemp")
            .where("vehicle.vehicleId = :vehicleId", { vehicleId })
            .andWhere("vehicle.timestamp >= :yesterday", { yesterday })
            .getRawOne();

        // 4. Calculate Metrics
        const totalAc = (meterStats.maxAc || 0) - (meterStats.minAc || 0);
        const totalDc = (vehicleStats.maxDc || 0) - (vehicleStats.minDc || 0);

        // Avoid division by zero
        const efficiency = totalAc > 0 ? totalDc / totalAc : 0;

        return {
            vehicleId,
            meterId,
            period: "24h",
            totalEnergyConsumedAc: parseFloat(totalAc.toFixed(2)),
            totalEnergyDeliveredDc: parseFloat(totalDc.toFixed(2)),
            efficiencyRatio: parseFloat(efficiency.toFixed(4)),
            averageBatteryTemp: parseFloat((vehicleStats.avgTemp || 0).toFixed(2)),
        };
    }
}
