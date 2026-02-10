import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity()
@Index(["meterId", "timestamp"]) // Optimizes queries for a specific meter over time
export class MeterReading {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    meterId!: string;

    @Column("float")
    kwhConsumedAc!: number;

    @Column("float")
    voltage!: number;

    @Column("timestamp")
    timestamp!: Date;
}
