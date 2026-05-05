import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema( {
    emplooyeNumber : {
        type : String,
        required : true,
    },

    firstName : {
        type : String,
        required : true
    },
    lastName : {
        type : String,
        required : true
    },
    position : {
        type : String,
        required : true
    },
    address : {
        type : String,
        required : true
    },
    telephone : {
        type : String,
        required : true,
        unique: true,
    },
    gender : {
        type : String,
        required : true
    },
    hiredDate : {
        type : Date,
        required : true
    },
    department : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Department",
        required : true
    },
    userID : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    }

},{timestamps : true});

employeeSchema.index({ userID: 1, emplooyeNumber: 1 }, { unique: true });

export default mongoose.model("Employees",employeeSchema);


