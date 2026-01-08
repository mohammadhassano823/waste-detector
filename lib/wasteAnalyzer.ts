export interface WasteAnalysisResult {
  wasteName: string
  category: "Organic" | "Paper" | "Plastic" | "Glass" | "Metal" | "Other"
  materialType: string
  recyclingSteps: string[]
  confidence: number
  binColor: string
}

// Color analysis helper
function analyzeImageColors(imageDataUrl: string): Promise<{ dominant: string; brightness: number }> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"

    img.onload = () => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")

      if (!ctx) {
        resolve({ dominant: "unknown", brightness: 0.5 })
        return
      }

      // Resize for faster processing
      const size = 100
      canvas.width = size
      canvas.height = size

      ctx.drawImage(img, 0, 0, size, size)
      const imageData = ctx.getImageData(0, 0, size, size)
      const data = imageData.data

      let r = 0,
        g = 0,
        b = 0
      let totalBrightness = 0
      const pixelCount = data.length / 4

      for (let i = 0; i < data.length; i += 4) {
        r += data[i]
        g += data[i + 1]
        b += data[i + 2]
        totalBrightness += (data[i] + data[i + 1] + data[i + 2]) / 3
      }

      r = Math.floor(r / pixelCount)
      g = Math.floor(g / pixelCount)
      b = Math.floor(b / pixelCount)
      const brightness = totalBrightness / pixelCount / 255

      // Determine dominant color category
      let dominant = "neutral"
      if (g > r && g > b && g > 100) dominant = "green"
      else if (r > g && r > b && r > 100) dominant = "red"
      else if (b > r && b > g && b > 100) dominant = "blue"
      else if (r > 150 && g > 150 && b < 100) dominant = "yellow"
      else if (r > 150 && g < 100 && b < 100) dominant = "red"
      else if (r < 100 && g > 150 && b < 100) dominant = "green"
      else if ((r + g + b) / 3 < 80) dominant = "black"
      else if ((r + g + b) / 3 > 200) dominant = "white"

      resolve({ dominant, brightness })
    }

    img.onerror = () => {
      resolve({ dominant: "unknown", brightness: 0.5 })
    }

    img.src = imageDataUrl
  })
}

const wasteClassification = {
  organic: {
    keywords: [
      "apple",
      "banana",
      "orange",
      "fruit",
      "vegetable",
      "food",
      "leaf",
      "plant",
      "flower",
      "carrot",
      "potato",
      "tomato",
      "lettuce",
      "broccoli",
      "cucumber",
      "pepper",
      "onion",
      "garlic",
      "corn",
      "pumpkin",
      "watermelon",
      "strawberry",
      "grape",
      "lemon",
      "lime",
      "peach",
      "pear",
      "plum",
      "cherry",
      "melon",
      "salad",
      "bread",
      "egg",
      "meat",
      "chicken",
      "fish",
      "cheese",
      "mushroom",
      "nut",
      "seed",
      "berry",
      "pineapple",
      "mango",
      "avocado",
      "cabbage",
      "spinach",
      "granny smith",
      "golden delicious",
      "red delicious",
      "fuji",
      "gala",
      "honeycrisp",
      "pomegranate",
      "kiwi",
      "papaya",
      "cantaloupe",
      "zucchini",
      "eggplant",
      "artichoke",
      "asparagus",
      "celery",
      "radish",
      "squash",
      "coffee",
      "tea",
      "shell",
      "garden",
      "yard",
      "compost",
    ],
    binColor: "Green",
    examples: [
      "Food Scraps",
      "Fruit Peels",
      "Vegetable Waste",
      "Garden Waste",
      "Coffee Grounds",
      "Tea Bags",
      "Eggshells",
    ],
  },
  paper: {
    keywords: [
      "paper",
      "cardboard",
      "box",
      "envelope",
      "book",
      "magazine",
      "newspaper",
      "notebook",
      "document",
      "carton",
      "wrapping",
      "tissue",
      "mail",
    ],
    binColor: "Blue",
    examples: ["Newspapers", "Magazines", "Office Paper", "Cardboard Boxes", "Paper Bags", "Envelopes", "Notebooks"],
  },
  plastic: {
    keywords: [
      "bottle",
      "container",
      "plastic",
      "cup",
      "straw",
      "bag",
      "package",
      "wrapper",
      "pet",
      "hdpe",
      "polystyrene",
      "pvc",
      "packaging",
      "disposable",
      "lid",
      "cap",
    ],
    binColor: "Blue",
    examples: [
      "PET Bottles",
      "HDPE Containers",
      "Plastic Bags",
      "Polystyrene",
      "PVC Pipes",
      "Plastic Packaging",
      "Straws",
    ],
  },
  glass: {
    keywords: ["glass", "jar", "wine", "beer", "window", "drinking", "vase", "mirror"],
    binColor: "Blue",
    examples: ["Glass Bottles", "Glass Jars", "Broken Glass", "Window Glass", "Drinking Glasses", "Glass Containers"],
  },
  metal: {
    keywords: [
      "can",
      "tin",
      "aluminum",
      "metal",
      "steel",
      "copper",
      "wire",
      "foil",
      "scrap",
      "iron",
      "brass",
      "bronze",
    ],
    binColor: "Blue",
    examples: ["Aluminum Cans", "Steel Cans", "Copper Wire", "Metal Containers", "Foil", "Scrap Metal"],
  },
  other: {
    electronics: {
      keywords: [
        "phone",
        "computer",
        "keyboard",
        "mouse",
        "screen",
        "monitor",
        "remote",
        "battery",
        "cable",
        "charger",
        "circuit",
        "electronic",
        "device",
        "laptop",
        "tablet",
        "camera",
      ],
      binColor: "Purple",
      examples: [
        "Old Phones",
        "Computers",
        "Batteries",
        "Chargers",
        "Circuit Boards",
        "Electronic Toys",
        "Monitors",
        "Keyboards",
      ],
    },
    textiles: {
      keywords: [
        "clothes",
        "fabric",
        "shoe",
        "bag",
        "towel",
        "bedding",
        "curtain",
        "clothing",
        "textile",
        "cloth",
        "shirt",
        "pants",
        "dress",
        "sock",
        "scarf",
        "jacket",
        "coat",
        "blanket",
      ],
      binColor: "Yellow",
      examples: ["Old Clothes", "Fabric Scraps", "Shoes", "Bags", "Towels", "Bedding", "Curtains"],
    },
  },
}

// TensorFlow.js MobileNet model for real object detection
let model: any = null

async function loadModel() {
  if (typeof window === "undefined") return null
  if (model) return model

  try {
    const tf = await import("@tensorflow/tfjs")
    const mobilenet = await import("@tensorflow-models/mobilenet")
    model = await mobilenet.load()
    return model
  } catch (error) {
    console.error("[v0] Error loading model:", error)
    return null
  }
}

function normalizeItemName(className: string, category: string): string {
  const name = className.toLowerCase()

  // Fruits
  if (
    name.includes("granny smith") ||
    name.includes("golden delicious") ||
    name.includes("red delicious") ||
    name.includes("fuji") ||
    name.includes("gala") ||
    name.includes("honeycrisp")
  )
    return "Apple"
  if (name.includes("orange")) return "Orange"
  if (name.includes("banana")) return "Banana"
  if (name.includes("strawberry")) return "Strawberry"
  if (name.includes("lemon")) return "Lemon"
  if (name.includes("pineapple")) return "Pineapple"
  if (name.includes("watermelon")) return "Watermelon"
  if (name.includes("cantaloupe") || name.includes("melon")) return "Melon"
  if (name.includes("grape")) return "Grapes"
  if (name.includes("peach")) return "Peach"
  if (name.includes("pear")) return "Pear"

  // Vegetables
  if (name.includes("broccoli")) return "Broccoli"
  if (name.includes("carrot")) return "Carrot"
  if (name.includes("cucumber")) return "Cucumber"
  if (name.includes("tomato")) return "Tomato"
  if (name.includes("potato")) return "Potato"
  if (name.includes("pepper") && !name.includes("shaker")) return "Bell Pepper"
  if (name.includes("corn")) return "Corn"
  if (name.includes("cabbage")) return "Cabbage"
  if (name.includes("lettuce")) return "Lettuce"

  // Category-specific normalization
  if (category === "Plastic") {
    if (name.includes("water bottle") || name.includes("pop bottle") || name.includes("wine bottle"))
      return "Plastic Bottle"
    if (name.includes("bottle")) return "Plastic Bottle"
    if (name.includes("container") || name.includes("tupperware")) return "Plastic Container"
    if (name.includes("bag")) return "Plastic Bag"
    if (name.includes("cup")) return "Plastic Cup"
    return "Plastic Item"
  }

  if (category === "Glass") {
    if (name.includes("bottle")) return "Glass Bottle"
    if (name.includes("jar")) return "Glass Jar"
    return "Glass Item"
  }

  if (category === "Metal") {
    if (name.includes("can") || name.includes("beer") || name.includes("soda")) return "Metal Can"
    if (name.includes("foil") || name.includes("aluminum")) return "Aluminum Foil"
    return "Metal Item"
  }

  if (category === "Paper") {
    if (name.includes("box") || name.includes("carton")) return "Cardboard Box"
    if (name.includes("newspaper")) return "Newspaper"
    if (name.includes("magazine")) return "Magazine"
    if (name.includes("envelope")) return "Envelope"
    return "Paper Item"
  }

  // Capitalize first letter
  return className
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function classifyFromPredictions(predictions: Array<{ className: string; probability: number }>): {
  category: "Organic" | "Paper" | "Plastic" | "Glass" | "Metal" | "Other"
  confidence: number
  detectedItem: string
  binColor: string
} {
  console.log("[v0] Model predictions:", predictions)

  // Check all predictions
  for (const pred of predictions) {
    const className = pred.className.toLowerCase()
    const confidence = pred.probability

    // Only consider predictions with reasonable confidence
    if (confidence < 0.08) continue

    // Check Organic
    for (const keyword of wasteClassification.organic.keywords) {
      if (className.includes(keyword)) {
        const itemName = normalizeItemName(pred.className, "Organic")
        console.log("[v0] Matched ORGANIC:", keyword, "in", className)
        return {
          category: "Organic",
          confidence,
          detectedItem: itemName,
          binColor: wasteClassification.organic.binColor,
        }
      }
    }

    // Check Paper
    for (const keyword of wasteClassification.paper.keywords) {
      if (className.includes(keyword)) {
        const itemName = normalizeItemName(pred.className, "Paper")
        console.log("[v0] Matched PAPER:", keyword, "in", className)
        return {
          category: "Paper",
          confidence,
          detectedItem: itemName,
          binColor: wasteClassification.paper.binColor,
        }
      }
    }

    // Check Plastic
    for (const keyword of wasteClassification.plastic.keywords) {
      if (className.includes(keyword)) {
        const itemName = normalizeItemName(pred.className, "Plastic")
        console.log("[v0] Matched PLASTIC:", keyword, "in", className)
        return {
          category: "Plastic",
          confidence,
          detectedItem: itemName,
          binColor: wasteClassification.plastic.binColor,
        }
      }
    }

    // Check Glass
    for (const keyword of wasteClassification.glass.keywords) {
      if (className.includes(keyword)) {
        const itemName = normalizeItemName(pred.className, "Glass")
        console.log("[v0] Matched GLASS:", keyword, "in", className)
        return {
          category: "Glass",
          confidence,
          detectedItem: itemName,
          binColor: wasteClassification.glass.binColor,
        }
      }
    }

    // Check Metal
    for (const keyword of wasteClassification.metal.keywords) {
      if (className.includes(keyword)) {
        const itemName = normalizeItemName(pred.className, "Metal")
        console.log("[v0] Matched METAL:", keyword, "in", className)
        return {
          category: "Metal",
          confidence,
          detectedItem: itemName,
          binColor: wasteClassification.metal.binColor,
        }
      }
    }

    // Check Electronics
    for (const keyword of wasteClassification.other.electronics.keywords) {
      if (className.includes(keyword)) {
        const itemName = normalizeItemName(pred.className, "Other")
        console.log("[v0] Matched ELECTRONICS:", keyword, "in", className)
        return {
          category: "Other",
          confidence,
          detectedItem: itemName,
          binColor: wasteClassification.other.electronics.binColor,
        }
      }
    }

    // Check Textiles
    for (const keyword of wasteClassification.other.textiles.keywords) {
      if (className.includes(keyword)) {
        const itemName = normalizeItemName(pred.className, "Other")
        console.log("[v0] Matched TEXTILES:", keyword, "in", className)
        return {
          category: "Other",
          confidence,
          detectedItem: itemName,
          binColor: wasteClassification.other.textiles.binColor,
        }
      }
    }
  }

  // Default to Other if nothing matches
  console.log("[v0] No specific match found, defaulting to Other")
  return {
    category: "Other",
    confidence: predictions[0]?.probability || 0.3,
    detectedItem: normalizeItemName(predictions[0]?.className || "Unknown Item", "Other"),
    binColor: "Black",
  }
}

function getWasteDetails(category: string, detectedItem: string) {
  switch (category) {
    case "Organic":
      return {
        materialType: "Biodegradable Organic Matter",
        recyclingSteps: [
          "Remove any packaging or non-organic materials",
          "Place in green organic waste bin",
          "Can be composted at home if available",
          "Keep separate from recyclables",
        ],
      }

    case "Paper":
      return {
        materialType: "Recyclable Paper/Cardboard",
        recyclingSteps: [
          "Keep dry and clean",
          "Remove any plastic or metal attachments",
          "Flatten boxes to save space",
          "Place in blue recycling bin",
        ],
      }

    case "Plastic":
      return {
        materialType: "Recyclable Plastic",
        recyclingSteps: [
          "Empty and rinse the container",
          "Remove caps and labels if possible",
          "Check for recycling number",
          "Place in blue recycling bin",
        ],
      }

    case "Glass":
      return {
        materialType: "Recyclable Glass",
        recyclingSteps: [
          "Rinse thoroughly",
          "Remove caps and lids",
          "Keep intact - do not break",
          "Place in blue recycling bin",
        ],
      }

    case "Metal":
      return {
        materialType: "Recyclable Metal",
        recyclingSteps: [
          "Rinse to remove food residue",
          "Crush cans to save space",
          "Remove paper labels if possible",
          "Place in blue recycling bin",
        ],
      }

    case "Other":
      if (detectedItem.toLowerCase().includes("electronic") || detectedItem.toLowerCase().includes("battery")) {
        return {
          materialType: "Electronic Waste (E-Waste)",
          recyclingSteps: [
            "Remove batteries if possible",
            "Wipe any personal data from devices",
            "Take to designated e-waste collection center",
            "Never dispose in regular trash",
          ],
        }
      }
      return {
        materialType: "Mixed Material",
        recyclingSteps: [
          "Check with local waste management",
          "Separate different materials if possible",
          "Take to appropriate collection center",
          "Contact recycling center for guidance",
        ],
      }

    default:
      return {
        materialType: "Unclassified Waste",
        recyclingSteps: [
          "Check with local waste management",
          "Separate materials where possible",
          "Contact recycling center for guidance",
          "Follow local disposal guidelines",
        ],
      }
  }
}

export async function analyzeWasteImage(imageDataUrl: string): Promise<WasteAnalysisResult> {
  try {
    const loadedModel = await loadModel()

    if (!loadedModel) {
      throw new Error("AI model not available")
    }

    const img = new Image()
    img.crossOrigin = "anonymous"

    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
      img.src = imageDataUrl
    })

    const predictions = await loadedModel.classify(img)
    const classification = classifyFromPredictions(predictions)
    const details = getWasteDetails(classification.category, classification.detectedItem)

    return {
      wasteName: classification.detectedItem,
      category: classification.category,
      materialType: details.materialType,
      recyclingSteps: details.recyclingSteps,
      confidence: classification.confidence,
      binColor: classification.binColor,
    }
  } catch (error: any) {
    console.error("[v0] Waste analysis error:", error)

    return {
      wasteName: "Unidentified Item",
      category: "Other",
      materialType: "Mixed Material",
      recyclingSteps: [
        "Check with local waste management",
        "Separate different materials if possible",
        "Contact recycling center for guidance",
      ],
      confidence: 0.3,
      binColor: "Black",
    }
  }
}
