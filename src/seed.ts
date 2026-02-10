import { AppDataSource } from "./config/database";
import { FleetMapping } from "./entities/FleetMapping";
import { MeterReading } from "./entities/MeterReading";
import { VehicleReading } from "./entities/VehicleReading";
import { DeviceState } from "./entities/DeviceState";

const seed = async () => {
    await AppDataSource.initialize();

    const mappingRepo = AppDataSource.getRepository(FleetMapping);
    const meterRepo = AppDataSource.getRepository(MeterReading);
    const vehicleRepo = AppDataSource.getRepository(VehicleReading);
    const deviceStateRepo = AppDataSource.getRepository(DeviceState);

    // 1. Create Mapping
    const vehicleId = "vehicle-123";
    const meterId = "meter-456";

    await mappingRepo.save({ vehicleId, meterId });
    console.log(`Mapped ${vehicleId} <-> ${meterId}`);

    // 2. Insert Historical Data (Last 24h)
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Meter Data (AC)
    await meterRepo.save([
        { meterId, kwhConsumedAc: 1000, voltage: 220, timestamp: yesterday },
        { meterId, kwhConsumedAc: 1050, voltage: 221, timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000) },
        { meterId, kwhConsumedAc: 1100, voltage: 219, timestamp: now },
    ]);

    // Vehicle Data (DC)
    await vehicleRepo.save([
        { vehicleId, soc: 50, kwhDeliveredDc: 800, batteryTemp: 25, timestamp: yesterday },
        { vehicleId, soc: 80, kwhDeliveredDc: 840, batteryTemp: 30, timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000) },
        { vehicleId, soc: 90, kwhDeliveredDc: 885, batteryTemp: 28, timestamp: now }, // 85 kwh delivered VS 100 kwh consumed = 0.85 efficiency
    ]);

    // 3. Hot Store State
    await deviceStateRepo.save([
        { deviceId: meterId, type: "METER", latestData: { kwhConsumedAc: 1100 }, lastActivity: now },
        { deviceId: vehicleId, type: "VEHICLE", latestData: { soc: 90 }, lastActivity: now },
    ]);

    console.log("Seeding complete!");
    process.exit();
};

seed().catch((err) => {
    console.error(err);
    process.exit(1);
});
