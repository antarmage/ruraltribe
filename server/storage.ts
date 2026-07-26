import { users, assets, yield_logs, activity_logs, land_parcels, workers, tasks, type User, type InsertUser, type Asset, type InsertAsset, type YieldLog, type InsertYieldLog, type ActivityLog, type InsertActivityLog, type LandParcel, type InsertLandParcel, type Worker, type InsertWorker, type Task, type InsertTask } from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Asset methods
  getAssetsByUserId(userId: number): Promise<Asset[]>;
  getAsset(id: number): Promise<Asset | undefined>;
  createAsset(asset: InsertAsset & { user_id: number }): Promise<Asset>;
  updateAsset(id: number, asset: Partial<Asset>): Promise<Asset | undefined>;
  deleteAsset(id: number): Promise<boolean>;
  
  // Yield log methods
  getYieldLogsByAssetId(assetId: number): Promise<YieldLog[]>;
  createYieldLog(log: InsertYieldLog & { asset_id: number }): Promise<YieldLog>;
  
  // Activity log methods
  getActivityLogsByAssetId(assetId: number): Promise<ActivityLog[]>;
  createActivityLog(log: InsertActivityLog & { asset_id: number }): Promise<ActivityLog>;
  
  // Land parcel methods
  getLandParcels(): Promise<LandParcel[]>;
  getLandParcel(id: number): Promise<LandParcel | undefined>;
  createLandParcel(parcel: InsertLandParcel): Promise<LandParcel>;
  updateLandParcel(id: number, parcel: Partial<LandParcel>): Promise<LandParcel | undefined>;
  
  // Worker methods
  getWorkersByUserId(userId: number): Promise<Worker[]>;
  getWorker(id: number): Promise<Worker | undefined>;
  createWorker(worker: InsertWorker & { user_id: number }): Promise<Worker>;
  updateWorker(id: number, worker: Partial<Worker>): Promise<Worker | undefined>;
  deleteWorker(id: number): Promise<boolean>;
  
  // Task methods
  getTasksByUserId(userId: number): Promise<Task[]>;
  getTasksByWorkerId(workerId: number): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask & { user_id: number; worker_id?: number; asset_id?: number }): Promise<Task>;
  updateTask(id: number, task: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private assets: Map<number, Asset>;
  private yieldLogs: Map<number, YieldLog>;
  private activityLogs: Map<number, ActivityLog>;
  private landParcels: Map<number, LandParcel>;
  private workers: Map<number, Worker>;
  private tasks: Map<number, Task>;
  private currentUserId: number;
  private currentAssetId: number;
  private currentYieldLogId: number;
  private currentActivityLogId: number;
  private currentLandParcelId: number;
  private currentWorkerId: number;
  private currentTaskId: number;

  constructor() {
    this.users = new Map();
    this.assets = new Map();
    this.yieldLogs = new Map();
    this.activityLogs = new Map();
    this.landParcels = new Map();
    this.workers = new Map();
    this.tasks = new Map();
    this.currentUserId = 1;
    this.currentAssetId = 1;
    this.currentYieldLogId = 1;
    this.currentActivityLogId = 1;
    this.currentLandParcelId = 1;
    this.currentWorkerId = 1;
    this.currentTaskId = 1;
    
    this.seedMockData();
  }

  private seedMockData() {
    // Create a demo user
    const demoUser: User = {
      id: 1,
      email: "demo@owntribe.com",
      password: "demo123",
      name: "Chief Farmer",
      village_name: "Greenhill Village",
      created_at: new Date(),
    };
    this.users.set(1, demoUser);
    this.currentUserId = 2;

    // Create demo assets
    const demoAssets: Asset[] = [
      {
        id: 1,
        user_id: 1,
        name: "Bessie",
        type: "cow",
        subtype: "Holstein Cow",
        status: "healthy",
        location: "Pasture A",
        image_url: "https://images.unsplash.com/photo-1516467508483-a7212febe31a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=240",
        metadata: { age: 3, weight: 650, health_score: 95 },
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 2,
        user_id: 1,
        name: "Daisy",
        type: "cow",
        subtype: "Holstein Cow",
        status: "check_required",
        location: "Pasture B",
        image_url: "https://images.unsplash.com/photo-1560114928-40f1f1eb26a0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=240",
        metadata: { age: 4, weight: 620, health_score: 72 },
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 3,
        user_id: 1,
        name: "Molly",
        type: "cow",
        subtype: "Jersey Cow",
        status: "healthy",
        location: "Pasture A",
        image_url: "https://images.unsplash.com/photo-1516467508483-a7212febe31a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=240",
        metadata: { age: 2, weight: 450, health_score: 88 },
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 4,
        user_id: 1,
        name: "North Field",
        type: "field",
        subtype: "Wheat Crop",
        status: "growing",
        location: "North Section",
        image_url: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=240",
        metadata: { growth_percentage: 85, days_to_harvest: 12, area: 5.2 },
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 5,
        user_id: 1,
        name: "South Field",
        type: "field",
        subtype: "Corn Crop",
        status: "mature",
        location: "South Section",
        image_url: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=240",
        metadata: { growth_percentage: 100, days_to_harvest: 0, area: 3.8 },
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    demoAssets.forEach(asset => this.assets.set(asset.id, asset));
    this.currentAssetId = 6;

    // Create demo yield logs
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const demoYieldLogs: YieldLog[] = [
      {
        id: 1,
        asset_id: 1,
        date: today,
        amount: "24.5",
        unit: "L",
        type: "milk",
        earnings: "87.00",
        notes: "Morning and evening milking",
      },
      {
        id: 2,
        asset_id: 2,
        date: today,
        amount: "18.2",
        unit: "L",
        type: "milk",
        earnings: "65.00",
        notes: "Reduced yield, needs check",
      },
      {
        id: 3,
        asset_id: 3,
        date: today,
        amount: "20.8",
        unit: "L",
        type: "milk",
        earnings: "74.00",
        notes: "Good quality milk",
      },
    ];

    demoYieldLogs.forEach(log => this.yieldLogs.set(log.id, log));
    this.currentYieldLogId = 4;

    // Create demo activity logs
    const demoActivityLogs: ActivityLog[] = [
      {
        id: 1,
        asset_id: 1,
        activity_type: "milking",
        description: "Morning milking completed",
        timestamp: new Date(today.getTime() - 6 * 60 * 60 * 1000), // 6 hours ago
        metadata: { amount: "12.3L", quality: "excellent" },
      },
      {
        id: 2,
        asset_id: 1,
        activity_type: "health_check",
        description: "All vitals normal",
        timestamp: new Date(today.getTime() - 4 * 60 * 60 * 1000), // 4 hours ago
        metadata: { temperature: "38.5°C", heart_rate: "60 bpm" },
      },
      {
        id: 3,
        asset_id: 2,
        activity_type: "health_check",
        description: "Shows signs of mild stress",
        timestamp: new Date(today.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
        metadata: { temperature: "39.2°C", heart_rate: "75 bpm" },
      },
    ];

    demoActivityLogs.forEach(log => this.activityLogs.set(log.id, log));
    this.currentActivityLogId = 4;

    // Create demo land parcels for lease
    const demoLandParcels: LandParcel[] = [
      {
        id: 1,
        name: "Riverside Meadow",
        size_acres: "12.5",
        location_x: "40.7580",
        location_y: "-73.9855",
        lease_price_per_acre: "450",
        soil_type: "Clay Loam",
        water_access: true,
        status: "available",
        owner_name: "Farmer Johnson",
        description: "Prime agricultural land with excellent drainage and river access. Perfect for crops requiring consistent moisture.",
        lease_duration_months: 24,
        created_at: new Date(),
      },
      {
        id: 2,
        name: "Hillside Orchard",
        size_acres: "8.2",
        location_x: "40.7489",
        location_y: "-73.9680",
        lease_price_per_acre: "650",
        soil_type: "Sandy Loam",
        water_access: false,
        status: "available",
        owner_name: "Green Valley Farms",
        description: "Elevated land with excellent sun exposure. Previously used for fruit trees, with existing irrigation infrastructure.",
        lease_duration_months: 36,
        created_at: new Date(),
      },
      {
        id: 3,
        name: "Golden Fields",
        size_acres: "25.0",
        location_x: "40.7614",
        location_y: "-73.9776",
        lease_price_per_acre: "380",
        soil_type: "Silty Clay",
        water_access: true,
        status: "available",
        owner_name: "Heritage Lands Co.",
        description: "Large flat field ideal for grain crops. Rich soil with high organic content and modern drainage systems.",
        lease_duration_months: 12,
        created_at: new Date(),
      },
      {
        id: 4,
        name: "Meadowbrook Pasture",
        size_acres: "18.7",
        location_x: "40.7692",
        location_y: "-73.9442",
        lease_price_per_acre: "320",
        soil_type: "Loamy Sand",
        water_access: true,
        status: "leased",
        owner_name: "Country Estates",
        description: "Grazing land with natural springs and existing fencing. Currently leased for cattle grazing.",
        lease_duration_months: 18,
        created_at: new Date(),
      },
      {
        id: 5,
        name: "Sunset Acres",
        size_acres: "15.3",
        location_x: "40.7556",
        location_y: "-73.9733",
        lease_price_per_acre: "520",
        soil_type: "Clay",
        water_access: true,
        status: "available",
        owner_name: "Sunset Farming LLC",
        description: "Well-maintained farmland with barn and equipment storage. Excellent for diverse crop rotation.",
        lease_duration_months: 12,
        created_at: new Date(),
      },
      {
        id: 6,
        name: "Pine Ridge Fields",
        size_acres: "9.8",
        location_x: "40.7445",
        location_y: "-73.9567",
        lease_price_per_acre: "480",
        soil_type: "Sandy Clay Loam",
        water_access: false,
        status: "unavailable",
        owner_name: "Pine Ridge Estates",
        description: "Scenic farmland with partial woodland. Currently under soil restoration program.",
        lease_duration_months: 24,
        created_at: new Date(),
      },
    ];

    demoLandParcels.forEach(parcel => {
      this.landParcels.set(parcel.id, parcel);
    });
    this.currentLandParcelId = 7;

    // Create demo workers
    const demoWorkers: Worker[] = [
      {
        id: 1,
        user_id: 1,
        name: "Sarah Miller",
        role: "livestock_specialist",
        skill_level: 4,
        hourly_rate: "25.00",
        availability: "available",
        phone: "+1-555-0123",
        email: "sarah.miller@email.com",
        hire_date: new Date(2024, 0, 15), // January 15, 2024
        notes: "Experienced with dairy cattle. Excellent with animal health monitoring.",
        created_at: new Date(),
      },
      {
        id: 2,
        user_id: 1,
        name: "Tom Rodriguez",
        role: "crop_manager",
        skill_level: 5,
        hourly_rate: "28.00",
        availability: "available",
        phone: "+1-555-0124",
        email: "tom.rodriguez@email.com",
        hire_date: new Date(2023, 8, 10), // September 10, 2023
        notes: "Master farmer with organic certification. Specializes in sustainable practices.",
        created_at: new Date(),
      },
      {
        id: 3,
        user_id: 1,
        name: "Jake Wilson",
        role: "equipment_operator",
        skill_level: 3,
        hourly_rate: "22.00",
        availability: "busy",
        phone: "+1-555-0125",
        email: "jake.wilson@email.com",
        hire_date: new Date(2024, 5, 1), // June 1, 2024
        notes: "Licensed heavy equipment operator. Currently maintaining the tractor.",
        created_at: new Date(),
      },
      {
        id: 4,
        user_id: 1,
        name: "Maria Santos",
        role: "farmhand",
        skill_level: 2,
        hourly_rate: "18.00",
        availability: "available",
        phone: "+1-555-0126",
        email: "maria.santos@email.com",
        hire_date: new Date(2024, 9, 20), // October 20, 2024
        notes: "New hire, eager to learn. Great with daily farm maintenance tasks.",
        created_at: new Date(),
      },
    ];

    demoWorkers.forEach(worker => {
      this.workers.set(worker.id, worker);
    });
    this.currentWorkerId = 5;

    // Create demo tasks
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const demoTasks: Task[] = [
      {
        id: 1,
        user_id: 1,
        worker_id: 1,
        asset_id: 1,
        title: "Morning Milking - Bessie",
        description: "Complete morning milking routine for Bessie. Check milk quality and record yield.",
        type: "milking",
        priority: "high",
        status: "in_progress",
        scheduled_start: new Date(now.getTime() + 2 * 60 * 60 * 1000), // 2 hours from now
        scheduled_end: new Date(now.getTime() + 3 * 60 * 60 * 1000), // 3 hours from now
        estimated_hours: 1,
        recurring: true,
        recurring_pattern: "daily",
        notes: "Be gentle with Bessie, she's been a bit skittish lately.",
        actual_start: null,
        actual_end: null,
        actual_hours: null,
        completion_notes: null,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 2,
        user_id: 1,
        worker_id: 2,
        asset_id: 4,
        title: "Harvest Wheat Field",
        description: "Begin harvesting the wheat field. Weather looks good for the next 3 days.",
        type: "harvesting",
        priority: "urgent",
        status: "pending",
        scheduled_start: tomorrow,
        scheduled_end: new Date(tomorrow.getTime() + 8 * 60 * 60 * 1000),
        estimated_hours: 8,
        recurring: false,
        recurring_pattern: null,
        notes: "Start early to avoid afternoon heat. Check moisture levels before beginning.",
        actual_start: null,
        actual_end: null,
        actual_hours: null,
        completion_notes: null,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 3,
        user_id: 1,
        worker_id: 3,
        asset_id: 5,
        title: "Tractor Maintenance",
        description: "Routine maintenance on the John Deere tractor. Oil change and filter replacement.",
        type: "maintenance",
        priority: "medium",
        status: "in_progress",
        scheduled_start: new Date(now.getTime() - 1 * 60 * 60 * 1000), // Started 1 hour ago
        scheduled_end: new Date(now.getTime() + 2 * 60 * 60 * 1000), // Ends in 2 hours
        actual_start: new Date(now.getTime() - 1 * 60 * 60 * 1000),
        estimated_hours: 3,
        recurring: false,
        recurring_pattern: null,
        notes: "Order new air filter if current one looks worn.",
        actual_end: null,
        actual_hours: null,
        completion_notes: null,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 4,
        user_id: 1,
        worker_id: 2,
        asset_id: null,
        title: "Soil Testing - North Field",
        description: "Collect soil samples from the north field for nutrient analysis.",
        type: "health_check",
        priority: "medium",
        status: "pending",
        scheduled_start: nextWeek,
        scheduled_end: new Date(nextWeek.getTime() + 4 * 60 * 60 * 1000),
        estimated_hours: 4,
        recurring: false,
        recurring_pattern: null,
        notes: "Send samples to AgriLab for analysis. Focus on nitrogen and pH levels.",
        actual_start: null,
        actual_end: null,
        actual_hours: null,
        completion_notes: null,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 5,
        user_id: 1,
        worker_id: 4,
        asset_id: null,
        title: "Feed Preparation",
        description: "Prepare and distribute feed for all livestock.",
        type: "feeding",
        priority: "high",
        status: "pending",
        scheduled_start: new Date(now.getTime() + 4 * 60 * 60 * 1000),
        scheduled_end: new Date(now.getTime() + 6 * 60 * 60 * 1000),
        estimated_hours: 2,
        recurring: true,
        recurring_pattern: "daily",
        notes: "Mix special nutrients for Daisy as per vet instructions.",
        actual_start: null,
        actual_end: null,
        actual_hours: null,
        completion_notes: null,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    demoTasks.forEach(task => {
      this.tasks.set(task.id, task);
    });
    this.currentTaskId = 6;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      ...insertUser,
      id,
      village_name: insertUser.village_name || "Greenhill Village",
      created_at: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getAssetsByUserId(userId: number): Promise<Asset[]> {
    return Array.from(this.assets.values()).filter(asset => asset.user_id === userId);
  }

  async getAsset(id: number): Promise<Asset | undefined> {
    return this.assets.get(id);
  }

  async createAsset(asset: InsertAsset & { user_id: number }): Promise<Asset> {
    const id = this.currentAssetId++;
    const newAsset: Asset = {
      ...asset,
      id,
      status: asset.status || "active",
      subtype: asset.subtype || null,
      location: asset.location || null,
      image_url: asset.image_url || null,
      metadata: asset.metadata || {},
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.assets.set(id, newAsset);
    return newAsset;
  }

  async updateAsset(id: number, updates: Partial<Asset>): Promise<Asset | undefined> {
    const asset = this.assets.get(id);
    if (!asset) return undefined;

    const updatedAsset: Asset = {
      ...asset,
      ...updates,
      updated_at: new Date(),
    };
    this.assets.set(id, updatedAsset);
    return updatedAsset;
  }

  async deleteAsset(id: number): Promise<boolean> {
    return this.assets.delete(id);
  }

  async getYieldLogsByAssetId(assetId: number): Promise<YieldLog[]> {
    return Array.from(this.yieldLogs.values()).filter(log => log.asset_id === assetId);
  }

  async createYieldLog(log: InsertYieldLog & { asset_id: number }): Promise<YieldLog> {
    const id = this.currentYieldLogId++;
    const newLog: YieldLog = {
      ...log,
      id,
      earnings: log.earnings || "0",
      notes: log.notes || null,
      date: new Date(),
    };
    this.yieldLogs.set(id, newLog);
    return newLog;
  }

  async getActivityLogsByAssetId(assetId: number): Promise<ActivityLog[]> {
    return Array.from(this.activityLogs.values()).filter(log => log.asset_id === assetId);
  }

  async createActivityLog(log: InsertActivityLog & { asset_id: number }): Promise<ActivityLog> {
    const id = this.currentActivityLogId++;
    const newLog: ActivityLog = {
      ...log,
      id,
      metadata: log.metadata || {},
      timestamp: new Date(),
    };
    this.activityLogs.set(id, newLog);
    return newLog;
  }

  // Land parcel methods
  async getLandParcels(): Promise<LandParcel[]> {
    return Array.from(this.landParcels.values());
  }

  async getLandParcel(id: number): Promise<LandParcel | undefined> {
    return this.landParcels.get(id);
  }

  async createLandParcel(insertParcel: InsertLandParcel): Promise<LandParcel> {
    const newParcel: LandParcel = {
      id: this.currentLandParcelId++,
      ...insertParcel,
      status: insertParcel.status || "available",
      description: insertParcel.description || null,
      owner_name: insertParcel.owner_name || null,
      water_access: insertParcel.water_access || null,
      lease_duration_months: insertParcel.lease_duration_months || null,
      created_at: new Date(),
    };
    this.landParcels.set(newParcel.id, newParcel);
    return newParcel;
  }

  async updateLandParcel(id: number, updates: Partial<LandParcel>): Promise<LandParcel | undefined> {
    const existingParcel = this.landParcels.get(id);
    if (!existingParcel) return undefined;

    const updatedParcel: LandParcel = {
      ...existingParcel,
      ...updates,
    };
    this.landParcels.set(id, updatedParcel);
    return updatedParcel;
  }

  // Worker methods
  async getWorkersByUserId(userId: number): Promise<Worker[]> {
    return Array.from(this.workers.values()).filter(worker => worker.user_id === userId);
  }

  async getWorker(id: number): Promise<Worker | undefined> {
    return this.workers.get(id);
  }

  async createWorker(worker: InsertWorker & { user_id: number }): Promise<Worker> {
    const newWorker: Worker = {
      id: this.currentWorkerId++,
      ...worker,
      skill_level: worker.skill_level || 1,
      availability: worker.availability || "available",
      phone: worker.phone || null,
      email: worker.email || null,
      notes: worker.notes || null,
      hire_date: new Date(),
      created_at: new Date(),
    };
    this.workers.set(newWorker.id, newWorker);
    return newWorker;
  }

  async updateWorker(id: number, updates: Partial<Worker>): Promise<Worker | undefined> {
    const existingWorker = this.workers.get(id);
    if (!existingWorker) return undefined;

    const updatedWorker: Worker = {
      ...existingWorker,
      ...updates,
    };
    this.workers.set(id, updatedWorker);
    return updatedWorker;
  }

  async deleteWorker(id: number): Promise<boolean> {
    return this.workers.delete(id);
  }

  // Task methods
  async getTasksByUserId(userId: number): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.user_id === userId);
  }

  async getTasksByWorkerId(workerId: number): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.worker_id === workerId);
  }

  async getTask(id: number): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(task: InsertTask & { user_id: number; worker_id?: number; asset_id?: number }): Promise<Task> {
    const newTask: Task = {
      id: this.currentTaskId++,
      ...task,
      worker_id: task.worker_id || null,
      asset_id: task.asset_id || null,
      description: task.description || null,
      priority: task.priority || "medium",
      status: task.status || "pending",
      scheduled_start: task.scheduled_start || null,
      scheduled_end: task.scheduled_end || null,
      actual_start: null,
      actual_end: null,
      estimated_hours: task.estimated_hours || null,
      actual_hours: null,
      recurring: task.recurring || false,
      recurring_pattern: task.recurring_pattern || null,
      notes: task.notes || null,
      completion_notes: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.tasks.set(newTask.id, newTask);
    return newTask;
  }

  async updateTask(id: number, updates: Partial<Task>): Promise<Task | undefined> {
    const existingTask = this.tasks.get(id);
    if (!existingTask) return undefined;

    const updatedTask: Task = {
      ...existingTask,
      ...updates,
      updated_at: new Date(),
    };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: number): Promise<boolean> {
    return this.tasks.delete(id);
  }
}

export const storage = new MemStorage();
