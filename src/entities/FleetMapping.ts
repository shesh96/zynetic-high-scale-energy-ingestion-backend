import { Entity, PrimaryColumn, Column } from "typeorm";

@Entity()
export class FleetMapping {
    @PrimaryColumn()
    vehicleId!: string;

    @Column()
    meterId!: string;
}
