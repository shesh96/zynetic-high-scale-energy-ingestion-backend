import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity()
@Index(["vehicleId", "timestamp"]) // Optimizes queries for a specific vehicle over time
export class VehicleReading {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    vehicleId!: string;

    @Column("float")
    soc!: number;

    @Column("float")
    kwhDeliveredDc!: number;

    @Column("float")
    batteryTemp!: number;

    @Column("timestamp")
    timestamp!: Date;
}
