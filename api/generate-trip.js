import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { requireSession } from "./lib/session.js";
import { adminDb } from "./lib/firebaseAdmin.js";
import { checkRateLimit } from "./lib/rateLimit.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY); // server-only key

const place = {
  type: SchemaType.OBJECT,
  properties: {
    placeName: { type: SchemaType.STRING },
    placeDetails: { type: SchemaType.STRING },
    placeImageUrl: { type: SchemaType.STRING },
    geoCoordinates: {
      type: SchemaType.OBJECT,
      properties: {
        latitude: { type: SchemaType.NUMBER },
        longitude: { type: SchemaType.NUMBER },
      },
      required: ["latitude", "longitude"],
    },
    ticketPricing: { type: SchemaType.STRING },
    rating: { type: SchemaType.NUMBER },
    time: { type: SchemaType.STRING },
    bestTimeToVisit: { type: SchemaType.STRING },
  },
  required: ["placeName", "placeDetails", "rating", "time"],
};

const tripSchema = {
  type: SchemaType.OBJECT,
  properties: {
    hotels: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          hotelName: { type: SchemaType.STRING },
          hotelAddress: { type: SchemaType.STRING },
          price: { type: SchemaType.STRING },
          hotelImageUrl: { type: SchemaType.STRING },
          geoCoordinates: {
            type: SchemaType.OBJECT,
            properties: {
              latitude: { type: SchemaType.NUMBER },
              longitude: { type: SchemaType.NUMBER },
            },
            required: ["latitude", "longitude"],
          },
          rating: { type: SchemaType.NUMBER },
          description: { type: SchemaType.STRING },
        },
        required: ["hotelName", "hotelAddress", "price", "rating"],
      },
    },
    itinerary: {
      type: SchemaType.OBJECT,
      properties: Object.fromEntries(
        Array.from({ length: 5 }, (_, i) => [
          `day${i + 1}`,
          { type: SchemaType.ARRAY, items: place },
        ]),
      ),
    },
  },
  required: ["hotels", "itinerary"],
};

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  generationConfig: {
    responseMimeType: "application/json",
    responseSchema: tripSchema,
  },
});

const AI_PROMPT = `Generate a Travel Plan for Location: {location}, for {totalDays} Days for {traveler} with a {budget} budget. Give me a Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating, Time travel each of the location for {totalDays} days with each day plan with best time to visit. Use keys "day1", "day2", etc. (not "Day 1") for the itinerary object, one per requested day, each mapping to an array of places.`;

const MAX_DAYS = 5;
const GENERATIONS_PER_DAY = 10;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const user = requireSession(req, res);
  if (!user) return;

  const { location, noOfDays, traveler, budget } = req.body || {};
  const days = Number(noOfDays);

  if (!location || !Number.isFinite(days) || days < 1 || days > MAX_DAYS) {
    return res.status(400).json({
      error: `noOfDays must be a number between 1 and ${MAX_DAYS}, and location is required.`,
    });
  }

  const { allowed } = await checkRateLimit(
    `generate-trip:${user.uid}`,
    GENERATIONS_PER_DAY,
    24 * 60 * 60 * 1000,
  );
  if (!allowed) {
    return res
      .status(429)
      .json({ error: "Daily trip generation limit reached. Try again tomorrow." });
  }

  try {
    const prompt = AI_PROMPT.replace("{location}", location)
      .replace(/{totalDays}/g, String(days))
      .replace("{traveler}", traveler || "Not specified")
      .replace("{budget}", budget || "Not specified");

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const text = rawText.replace(/^```json\s*|^```\s*|```\s*$/g, "").trim();

    let tripData;
    try {
      tripData = JSON.parse(text);
    } catch {
      console.error("Gemini returned non-JSON response:", rawText);
      return res.status(502).json({ error: "AI response could not be parsed. Please try again." });
    }

    if (!Array.isArray(tripData.hotels) || typeof tripData.itinerary !== "object") {
      console.error("Gemini response missing expected fields:", tripData);
      return res.status(502).json({ error: "AI response was incomplete. Please try again." });
    }

    const trimmedItinerary = {};
    for (let i = 1; i <= days; i++) {
      const key = `day${i}`;
      trimmedItinerary[key] = Array.isArray(tripData.itinerary[key])
        ? tripData.itinerary[key]
        : [];
    }
    tripData.itinerary = trimmedItinerary;

    const docId = Date.now().toString();
    await adminDb
      .collection("AITrips")
      .doc(docId)
      .set({
        userSelection: { location, noOfDays: days, traveler, budget },
        tripData,
        userEmail: user.email,
        userId: user.uid,
        id: docId,
        createdAt: new Date().toISOString(),
      });

    return res.status(200).json({ tripId: docId });
  } catch (err) {
    console.error("generate-trip failed:", err);
    return res.status(500).json({ error: "Failed to generate trip." });
  }
}