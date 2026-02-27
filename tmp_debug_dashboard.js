const mongoose = require('mongoose');
require('dotenv').config();
const Project = require('./models/Project');
const Harvest = require('./models/Harvest');
const Expense = require('./models/Expense');
const User = require('./models/User');

async function debugDashboard() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        // Simulate Admin user
        const user = await User.findOne({ role: 'admin' });
        if (!user) {
            console.log('No admin user found');
            return;
        }

        const projectFilter = {};
        const activeProjects = await Project.find(projectFilter).sort({ createdAt: -1 }).lean();
        console.log('Active Projects found:', activeProjects.length);

        let activeProjectId = activeProjects[0] ? activeProjects[0]._id : null;
        console.log('Selected activeProjectId:', activeProjectId);

        let stats = null;
        let selectedProject = null;

        if (activeProjectId) {
            selectedProject = activeProjects.find((p) => p._id.toString() === activeProjectId.toString());
        }

        if (activeProjectId && !selectedProject) {
            selectedProject = await Project.findById(activeProjectId).lean();
        }

        if (selectedProject) {
            console.log('Selected Project:', selectedProject.name);

            const harvestAgg = await Harvest.aggregate([
                { $match: { projectId: selectedProject._id } },
                {
                    $group: {
                        _id: '$projectId',
                        totalKgHarvested: { $sum: '$kgHarvested' },
                        totalWaste: { $sum: '$wasteKg' },
                        totalRevenue: { $sum: '$totalRevenue' }
                    }
                }
            ]);
            console.log('Harvest Aggregation result:', harvestAgg);

            const expenseAgg = await Expense.aggregate([
                { $match: { projectId: selectedProject._id } },
                {
                    $group: {
                        _id: '$projectId',
                        totalExpenses: { $sum: '$amount' }
                    }
                }
            ]);
            console.log('Expense Aggregation result:', expenseAgg);

            const h = harvestAgg[0] || { totalKgHarvested: 0, totalWaste: 0, totalRevenue: 0 };
            const e = expenseAgg[0] || { totalExpenses: 0 };

            const totalSeeds = selectedProject.seedCount || 0;
            const totalKgHarvested = h.totalKgHarvested || 0;
            const totalWaste = h.totalWaste || 0;
            const totalRevenue = h.totalRevenue || 0;
            const totalExpenses = e.totalExpenses || 0;
            const netProfit = totalRevenue - totalExpenses;

            const harvestsHistory = await Harvest.find({ projectId: selectedProject._id })
                .sort({ date: 1 })
                .lean();

            console.log('Harvest History fetched, count:', harvestsHistory.length);

            stats = {
                totalSeeds,
                totalKgHarvested,
                totalWaste,
                totalRevenue,
                totalExpenses,
                netProfit,
                harvestsHistory
            };

            console.log('Stats object built successfully');
        }

        console.log('Simulating Render...');
        // If it reached here, the controller logic is fine.

        await mongoose.disconnect();
        console.log('Done');
    } catch (err) {
        console.error('ERROR in trace:', err);
        process.exit(1);
    }
}

debugDashboard();
