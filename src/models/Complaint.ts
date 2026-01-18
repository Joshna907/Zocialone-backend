import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from "sequelize-typescript";
import { Optional } from "sequelize";
import { User } from "./User";

export enum ComplaintType {
    LIVE_DEMO = "live_demo",
    BILLING_ISSUE = "billing_issue",
    TECHNICAL_ISSUE = "technical_issue",
    FEEDBACK = "feedback",
}

export enum ComplaintStatus {
    RAISED = "raised",
    IN_PROGRESS = "in_progress",
    WAITING_ON_USER = "waiting_on_user",
    RESOLVED = "resolved",
    CLOSED = "closed",
}



interface ComplaintCreationAttributes {
    id?: number;
    user_id: number;
    complaint_type: ComplaintType;
    status?: ComplaintStatus;
    details?: any;
    status_updated_at?: Date;
}

@Table({ tableName: "complaints", timestamps: true })
export class Complaint extends Model<Complaint, ComplaintCreationAttributes> {
    @ForeignKey(() => User)
    @Column({
        type: DataType.INTEGER,
        allowNull: false
    })
    user_id!: number;

    @BelongsTo(() => User)
    user!: User;

    @Column({
        type: DataType.ENUM(...Object.values(ComplaintType)),
        allowNull: false
    })
    complaint_type!: ComplaintType;

    @Column({
        type: DataType.ENUM(...Object.values(ComplaintStatus)),
        defaultValue: ComplaintStatus.RAISED
    })
    status!: ComplaintStatus;

    @Column({
        type: DataType.JSON, // Use JSONB/JSON for flexible structure
        allowNull: true
    })
    details!: any;

    @Column({
        type: DataType.DATE,
        defaultValue: DataType.NOW,
        allowNull: false
    })
    status_updated_at!: Date;
}
