import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema( {
    departmentCode : {
        type : String,
        required : true,
    },
    departmentName : {
        type : String,
        required : true
    },
    grossSalary : {
        type : String,
        required : true
    },
    fixedDeduction : {
        type : String,
        required : true,
        default : "0"
    },
    userID : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    }


},{timestamps : true});

departmentSchema.index({ userID: 1, departmentCode: 1 }, { unique: true });

export default mongoose.model("Department",departmentSchema);


