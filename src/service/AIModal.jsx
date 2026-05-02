import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = "AIzaSyC8ciBa6UBK1xi55Ka0jFG-AMGBRhQtAd4";
const genAI = new GoogleGenerativeAI(apiKey);

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

const generationConfig = {
  temperature: 1,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 8192,
  responseMimeType: "application/json",
};

export const chatSession = model.startChat({
  generationConfig,
  history: [
    {
      role: "user",
      parts: [
        {
          text: "Generate Travel Plan for Location: Las Vegas, for 3 Days for Couple with a Cheap budget, Give me a Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating, Time travel each of the location for 3 days with each day plan with best time to visit in JSON format",
        },
      ],
    },
    {
      role: "model",
      parts: [
        {
          text: `\`\`\`json
{
  "hotels": [
    {
      "hotelName": "The D Las Vegas",
      "hotelAddress": "301 Fremont Street, Las Vegas, NV 89101",
      "price": "₹4,000–₹8,000 per night (approx.)",
      "hotelImageUrl": "https://www.theDcasino.com/images/hero/main-hero-02.jpg",
      "geoCoordinates": { "latitude": 36.1695, "longitude": -115.1438 },
      "rating": 3.8,
      "description": "A centrally located hotel on Fremont Street offering affordable rooms and a vibrant atmosphere."
    },
    {
      "hotelName": "Circus Circus Hotel & Casino",
      "hotelAddress": "2880 S Las Vegas Blvd, Las Vegas, NV 89109",
      "price": "₹3,200–₹6,400 per night (approx.)",
      "hotelImageUrl": "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/1a/21/2a/a0/circus-circus-hotel.jpg?w=1200&h=-1&s=1",
      "geoCoordinates": { "latitude": 36.1215, "longitude": -115.1726 },
      "rating": 3.5,
      "description": "A classic Vegas hotel known for its affordable rates and family-friendly amenities, including a circus act."
    },
    {
      "hotelName": "Main Street Station Casino, Brewery & Hotel",
      "hotelAddress": "200 S. Main Street, Las Vegas, NV 89101",
      "price": "₹4,800–₹9,600 per night (approx.)",
      "hotelImageUrl": "https://www.mainstreetstationcasino.com/wp-content/uploads/2023/06/MSS-Exterior-Hero-Image.jpg",
      "geoCoordinates": { "latitude": 36.1694, "longitude": -115.1407 },
      "rating": 4.0,
      "description": "A historic hotel located in Downtown Las Vegas offering a blend of old-Vegas charm and modern amenities."
    }
  ],
  "itinerary": {
    "day1": [
      {
        "placeName": "Fremont Street Experience",
        "placeDetails": "A pedestrian mall featuring a dazzling light show and street performers.",
        "placeImageUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Fremont_Street_Experience_at_night.jpg/1280px-Fremont_Street_Experience_at_night.jpg",
        "geoCoordinates": { "latitude": 36.1699, "longitude": -115.1416 },
        "ticketPricing": "Free",
        "rating": 4.5,
        "time": "Evening (7 PM onwards)"
      },
      {
        "placeName": "Downtown Container Park",
        "placeDetails": "Unique shopping and dining experience in repurposed shipping containers.",
        "placeImageUrl": "https://www.containerpark.com/wp-content/uploads/2022/10/DSC_7737-scaled.jpg",
        "geoCoordinates": { "latitude": 36.1704, "longitude": -115.1349 },
        "ticketPricing": "Free entry",
        "rating": 4.2,
        "time": "Afternoon (2 PM - 5 PM)"
      }
    ],
    "day2": [
      {
        "placeName": "The Strip (South)",
        "placeDetails": "Walk the iconic Las Vegas Strip, admiring the hotels and casinos. Focus on the south end to save on transportation costs.",
        "placeImageUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Las_Vegas_Strip_at_Night.jpg/1280px-Las_Vegas_Strip_at_Night.jpg",
        "geoCoordinates": { "latitude": 36.1076, "longitude": -115.1726 },
        "ticketPricing": "Free (unless you enter casinos/attractions)",
        "rating": 5.0,
        "time": "Late Morning (10 AM - 6 PM)"
      },
      {
        "placeName": "Bellagio Fountains",
        "placeDetails": "Free water show with music and lights.",
        "placeImageUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Bellagio_Fountains_at_night.jpg/1280px-Bellagio_Fountains_at_night.jpg",
        "geoCoordinates": { "latitude": 36.1117, "longitude": -115.1731 },
        "ticketPricing": "Free",
        "rating": 4.8,
        "time": "Evening (8 PM - 9 PM)"
      }
    ],
    "day3": [
      {
        "placeName": "Seven Magic Mountains",
        "placeDetails": "Colorful art installation south of Las Vegas (requires transportation). Consider ride-sharing for cost-effectiveness.",
        "placeImageUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Seven_Magic_Mountains_2016.jpg/1280px-Seven_Magic_Mountains_2016.jpg",
        "geoCoordinates": { "latitude": 35.9711, "longitude": -114.9828 },
        "ticketPricing": "Free",
        "rating": 4.6,
        "time": "Morning (9 AM - 12 PM)"
      },
      {
        "placeName": "Red Rock Canyon National Conservation Area",
        "placeDetails": "Hiking and scenic views (may require a small entrance fee, check current prices). Choose shorter, less strenuous trails.",
        "placeImageUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Red_Rock_Canyon_National_Conservation_Area_%281%29.jpg/1280px-Red_Rock_Canyon_National_Conservation_Area_%281%29.jpg",
        "geoCoordinates": { "latitude": 36.1989, "longitude": -115.5255 },
        "ticketPricing": "₹1,200 per vehicle (approx.)",
        "rating": 4.7,
        "time": "Afternoon (1 PM - 5 PM)"
      }
    ]
  }
}
\`\`\`
      `
        }
      ]
    }
  ],
});
