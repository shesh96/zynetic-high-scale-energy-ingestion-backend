import { AppDataSource } from "../config/database";
import { MeterReading } from "../entities/MeterReading";
import { VehicleReading } from "../entities/VehicleReading";
import { DeviceState } from "../entities/DeviceState";
import { z } from "zod";

const MeterSchema = z.object({
    meterId: z.string(),
    kwhConsumedAc: z.number(),
    voltage: z.number(),
    timestamp: z.string().or(z.date()).transform((val) => new Date(val)),
});

const VehicleSchema = z.object({
    vehicleId: z.string(),
    soc: z.number(),
    kwhDeliveredDc: z.number(),
    batteryTemp: z.number(),
    timestamp: z.string().or(z.date()).transform((val) => new Date(val)),
});

export class IngestionService {
    private meterRepo = AppDataSource.getRepository(MeterReading);
    private vehicleRepo = AppDataSource.getRepository(VehicleReading);
    private deviceStateRepo = AppDataSource.getRepository(DeviceState);

    async ingest(payload: any) {
        // 1. Polymorphic Detection
        if ("meterId" in payload) {
            return this.handleMeter(payload);
        } else if ("vehicleId" in payload) {
            return this.handleVehicle(payload);
        } else {
            throw new Error("Unknown telemetry format");
        }
    }

    private async handleMeter(payload: any) {
        const data = MeterSchema.parse(payload);

        // Cold Store (Append)
        const reading = this.meterRepo.create(data);
        await this.meterRepo.save(reading);

        // Hot Store (Upsert)
        await this.deviceStateRepo.save({
            deviceId: data.meterId,
            type: "METER",
            latestData: data,
            lastActivity: data.timestamp,
        });

        return { status: "success", type: "METER", id: data.meterId };
    }

    private async handleVehicle(payload: any) {
        const data = VehicleSchema.parse(payload);

        // Cold Store (Append)
        const reading = this.vehicleRepo.create(data);
        await this.vehicleRepo.save(reading);

        // Hot Store (Upsert)
        await this.deviceStateRepo.save({
            deviceId: data.vehicleId,
            type: "VEHICLE",
            latestData: data,
            lastActivity: data.timestamp,
        });

        return { status: "success", type: "VEHICLE", id: data.vehicleId };
    }
}
