import { Table, Column, Model, DataType, HasMany } from "sequelize-typescript";
import { Optional } from "sequelize";
import { Complaint } from "./Complaint";

interface UserCreationAttributes {
    id?: number;
    name: string;
    email: string;
    password: string;
    business_name?: string | null;
    role?: "user" | "admin";
    last_login_at?: Date | null;
    onboarding_stage?: number;
    onboarding_complete?: boolean;
    current_stage_entered_at?: Date | null;
    reminders_sent?: string[];
}

@Table({ tableName: "users", timestamps: true })
export class User extends Model<User, UserCreationAttributes> {
    @Column({
        type: DataType.STRING,
        allowNull: false
    })
    name!: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        unique: true
    })
    email!: string;

    @Column({
        type: DataType.STRING,
        allowNull: false
    })
    password!: string;

    @Column({
        type: DataType.STRING,
        allowNull: true
    })
    business_name!: string | null;

    @Column({
        type: DataType.ENUM("user", "admin"),
        defaultValue: "user"
    })
    role!: "user" | "admin";

    @Column({
        type: DataType.DATE,
        allowNull: true
    })
    last_login_at!: Date | null;

    @Column({
        type: DataType.INTEGER,
        defaultValue: 0
    })
    onboarding_stage!: number;

    @Column({
        type: DataType.BOOLEAN,
        defaultValue: false
    })
    onboarding_complete!: boolean;

    @Column({
        type: DataType.DATE,
        allowNull: true
    })
    current_stage_entered_at!: Date | null;

    @Column({
        type: DataType.JSON, // Use JSON for arrays in Postgres
        defaultValue: []
    })
    reminders_sent!: string[];

    @HasMany(() => Complaint)
    complaints!: Complaint[];
}
