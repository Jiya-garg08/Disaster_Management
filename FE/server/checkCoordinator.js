
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./src/config/db");
const User = require("./src/models/user");

async function checkCoordinator() {
    try {
        await connectDB();

        const user = await User.findOne({
            email: "coordinator@relief.local"
        }).select("+password");

        if (!user) {
            console.log("ACCOUNT_FOUND: false");
            return;
        }

        console.log("ACCOUNT_FOUND: true");
        console.log("ACCOUNT_ROLE:", user.role);
        console.log("ACCOUNT_ACTIVE:", user.isActive);

        const passwordMatches =
            await user.comparePassword("relief123");

        console.log("PASSWORD_MATCH:", passwordMatches);

    } catch (error) {
        console.error("Diagnostic error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

checkCoordinator();
