import mongoose from "mongoose";

const salarySchema = new mongoose.Schema( {
    grossSalary : {
        type : String,
        required : true
    },
    totalDeduction : {
        type : Number,
        required : true
    },
    netSalary : {
        type : Number,
        required : true
    },
    month : {
        type : Date,
        required : true
    },
    emplooyeNumber : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Employees"
    },
    userID : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    }
},{timestamps : true});

export default mongoose.model("Salary",salarySchema);