import { Entity, PrimaryColumn, Column, UpdateDateColumn } from "typeorm";

@Entity()
export class DeviceState {
    @PrimaryColumn()
    deviceId!: string;

    @Column()
    type!: "METER" | "VEHICLE";

    @Column("jsonb")
    latestData!: any; // Stores the full latest payload

    @UpdateDateColumn()
    lastActivity!: Date;
}
