import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertAssetSchema, insertYieldLogSchema, insertActivityLogSchema, insertLandParcelSchema, insertWorkerSchema, insertTaskSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(400).json({ message: "Registration failed" });
    }
  });

  // Asset routes
  app.get("/api/assets", async (req, res) => {
    try {
      const userId = parseInt(req.query.userId as string);
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      const assets = await storage.getAssetsByUserId(userId);
      res.json(assets);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch assets" });
    }
  });

  app.get("/api/assets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const asset = await storage.getAsset(id);
      
      if (!asset) {
        return res.status(404).json({ message: "Asset not found" });
      }

      res.json(asset);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch asset" });
    }
  });

  app.post("/api/assets", async (req, res) => {
    try {
      const assetData = insertAssetSchema.parse(req.body);
      const userId = parseInt(req.body.user_id);
      
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      const asset = await storage.createAsset({ ...assetData, user_id: userId });
      res.json(asset);
    } catch (error) {
      res.status(400).json({ message: "Failed to create asset" });
    }
  });

  app.put("/api/assets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const asset = await storage.updateAsset(id, updates);
      if (!asset) {
        return res.status(404).json({ message: "Asset not found" });
      }

      res.json(asset);
    } catch (error) {
      res.status(400).json({ message: "Failed to update asset" });
    }
  });

  app.delete("/api/assets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteAsset(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Asset not found" });
      }

      res.json({ message: "Asset deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete asset" });
    }
  });

  // Yield log routes
  app.get("/api/assets/:id/yield-logs", async (req, res) => {
    try {
      const assetId = parseInt(req.params.id);
      const logs = await storage.getYieldLogsByAssetId(assetId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch yield logs" });
    }
  });

  app.post("/api/assets/:id/yield-logs", async (req, res) => {
    try {
      const assetId = parseInt(req.params.id);
      const logData = insertYieldLogSchema.parse(req.body);
      
      const log = await storage.createYieldLog({ ...logData, asset_id: assetId });
      res.json(log);
    } catch (error) {
      res.status(400).json({ message: "Failed to create yield log" });
    }
  });

  // Activity log routes
  app.get("/api/assets/:id/activity-logs", async (req, res) => {
    try {
      const assetId = parseInt(req.params.id);
      const logs = await storage.getActivityLogsByAssetId(assetId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activity logs" });
    }
  });

  app.post("/api/assets/:id/activity-logs", async (req, res) => {
    try {
      const assetId = parseInt(req.params.id);
      const logData = insertActivityLogSchema.parse(req.body);
      
      const log = await storage.createActivityLog({ ...logData, asset_id: assetId });
      res.json(log);
    } catch (error) {
      res.status(400).json({ message: "Failed to create activity log" });
    }
  });

  // Dashboard summary route
  app.get("/api/dashboard/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const assets = await storage.getAssetsByUserId(userId);
      
      let totalYield = 0;
      let totalEarnings = 0;
      let healthyAssets = 0;
      
      for (const asset of assets) {
        const yieldLogs = await storage.getYieldLogsByAssetId(asset.id);
        const todaysLogs = yieldLogs.filter(log => {
          const logDate = log.date ? new Date(log.date) : new Date();
          const today = new Date();
          return logDate.toDateString() === today.toDateString();
        });
        
        todaysLogs.forEach(log => {
          totalYield += parseFloat(log.amount);
          totalEarnings += parseFloat(log.earnings || "0");
        });
        
        if (asset.status === "healthy") {
          healthyAssets++;
        }
      }
      
      const healthScore = assets.length > 0 ? Math.round((healthyAssets / assets.length) * 100) : 0;
      
      res.json({
        totalYield: totalYield.toFixed(1),
        totalEarnings: totalEarnings.toFixed(0),
        healthScore,
        assetCount: assets.length,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Health alerts endpoint
  app.get("/api/health-alerts/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const assets = await storage.getAssetsByUserId(userId);
      
      const alerts = [];
      
      for (const asset of assets) {
        // Check for health issues
        if (asset.status === 'check_required') {
          alerts.push({
            id: `health-${asset.id}`,
            assetId: asset.id,
            assetName: asset.name,
            type: 'health_alert',
            severity: 'high',
            title: `Health Alert: ${asset.name}`,
            message: `${asset.name} requires immediate attention. Please check its health status.`,
            timestamp: new Date().toISOString(),
          });
        }
        
        // Check for low health scores (cows)
        if (asset.type === 'cow' && asset.metadata && typeof asset.metadata === 'object' && 'health_score' in asset.metadata) {
          const healthScore = asset.metadata.health_score as number;
          if (healthScore < 80) {
            alerts.push({
              id: `low-health-${asset.id}`,
              assetId: asset.id,
              assetName: asset.name,
              type: 'health_alert',
              severity: healthScore < 70 ? 'critical' : 'medium',
              title: `Low Health Score: ${asset.name}`,
              message: `${asset.name}'s health score is ${healthScore}%. Consider veterinary consultation.`,
              timestamp: new Date().toISOString(),
            });
          }
        }
        
        // Check for crops ready for harvest
        if (asset.type === 'field' && asset.status === 'mature') {
          alerts.push({
            id: `harvest-${asset.id}`,
            assetId: asset.id,
            assetName: asset.name,
            type: 'yield_alert',
            severity: 'medium',
            title: `Harvest Ready: ${asset.name}`,
            message: `${asset.name} is ready for harvest. Don't miss the optimal harvest window!`,
            timestamp: new Date().toISOString(),
          });
        }
      }
      
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch health alerts" });
    }
  });

  // Land parcel routes
  app.get("/api/land-parcels", async (req, res) => {
    try {
      const parcels = await storage.getLandParcels();
      res.json(parcels);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch land parcels" });
    }
  });

  app.get("/api/land-parcels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parcel = await storage.getLandParcel(id);
      if (!parcel) {
        return res.status(404).json({ message: "Land parcel not found" });
      }
      res.json(parcel);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch land parcel" });
    }
  });

  app.post("/api/land-parcels", async (req, res) => {
    try {
      const parcelData = insertLandParcelSchema.parse(req.body);
      const parcel = await storage.createLandParcel(parcelData);
      res.status(201).json(parcel);
    } catch (error) {
      res.status(400).json({ message: "Failed to create land parcel" });
    }
  });

  app.patch("/api/land-parcels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parcel = await storage.updateLandParcel(id, req.body);
      if (!parcel) {
        return res.status(404).json({ message: "Land parcel not found" });
      }
      res.json(parcel);
    } catch (error) {
      res.status(500).json({ message: "Failed to update land parcel" });
    }
  });

  // Worker routes
  app.get("/api/workers", async (req, res) => {
    try {
      const userId = parseInt(req.query.userId as string);
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }
      const workers = await storage.getWorkersByUserId(userId);
      res.json(workers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workers" });
    }
  });

  app.get("/api/workers/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const worker = await storage.getWorker(id);
      if (!worker) {
        return res.status(404).json({ message: "Worker not found" });
      }
      res.json(worker);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch worker" });
    }
  });

  app.post("/api/workers", async (req, res) => {
    try {
      const userId = parseInt(req.body.userId);
      const workerData = insertWorkerSchema.parse(req.body);
      const worker = await storage.createWorker({ ...workerData, user_id: userId });
      res.status(201).json(worker);
    } catch (error) {
      res.status(400).json({ message: "Failed to create worker" });
    }
  });

  app.patch("/api/workers/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const worker = await storage.updateWorker(id, req.body);
      if (!worker) {
        return res.status(404).json({ message: "Worker not found" });
      }
      res.json(worker);
    } catch (error) {
      res.status(500).json({ message: "Failed to update worker" });
    }
  });

  app.delete("/api/workers/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteWorker(id);
      if (!deleted) {
        return res.status(404).json({ message: "Worker not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete worker" });
    }
  });

  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const userId = parseInt(req.query.userId as string);
      const workerId = req.query.workerId ? parseInt(req.query.workerId as string) : null;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      let tasks;
      if (workerId) {
        tasks = await storage.getTasksByWorkerId(workerId);
      } else {
        tasks = await storage.getTasksByUserId(userId);
      }
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const task = await storage.getTask(id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const userId = parseInt(req.body.userId);
      const workerId = req.body.workerId ? parseInt(req.body.workerId) : undefined;
      const assetId = req.body.assetId ? parseInt(req.body.assetId) : undefined;
      const taskData = insertTaskSchema.parse(req.body);
      
      const task = await storage.createTask({ 
        ...taskData, 
        user_id: userId,
        worker_id: workerId,
        asset_id: assetId
      });
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ message: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const task = await storage.updateTask(id, req.body);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteTask(id);
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
