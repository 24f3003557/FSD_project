import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import User from "../models/User.js";
import Gig from "../models/Gig.js";

const demoPassword = "Demo@123";

const students = [
  { name: "Aarav Sharma", role: "freelancer", collegeName: "BMSCE", skills: ["Web Development", "React"] },
  { name: "Priya Reddy", role: "freelancer", collegeName: "BMSCE", skills: ["UI/UX", "Figma"] },
  { name: "Rahul Kumar", role: "freelancer", collegeName: "BMSCE", skills: ["Python", "Data Science"] },
  { name: "Sneha Patil", role: "freelancer", collegeName: "BMSCE", skills: ["Content Writing"] },
  { name: "Aditya Verma", role: "student", collegeName: "BMSCE", skills: ["Java", "C"] },
  { name: "Ananya Rao", role: "student", collegeName: "BMSCE", skills: ["Graphic Design"] },
  { name: "Karthik Shetty", role: "freelancer", collegeName: "BMSCE", skills: ["Video Editing"] },
  { name: "Divya Nair", role: "student", collegeName: "BMSCE", skills: ["Marketing"] }
];

const gigs = [
  {
    sellerName: "Aarav Sharma",
    title: "I will build a responsive React website",
    description: "I will build a clean, responsive React website with reusable components and mobile-friendly layouts.",
    category: "Web Development",
    tags: ["React", "Web Development", "Responsive"],
    pricePaise: 150000,
    deliveryDays: 5
  },
  {
    sellerName: "Priya Reddy",
    title: "I will design a professional UI in Figma",
    description: "I will create a polished, professional Figma UI with clear components and practical layout choices.",
    category: "Design",
    tags: ["UI/UX", "Figma", "Graphic Design"],
    pricePaise: 50000,
    deliveryDays: 3
  },
  {
    sellerName: "Rahul Kumar",
    title: "I will help you with Python projects",
    description: "I can help explain, debug, and complete Python college projects with clear and maintainable code.",
    category: "Programming",
    tags: ["Python", "Data Science", "Projects"],
    pricePaise: 80000,
    deliveryDays: 4
  },
  {
    sellerName: "Sneha Patil",
    title: "I will write professional project documentation",
    description: "I will write structured, professional project documentation that is clear, complete, and presentation-ready.",
    category: "Writing",
    tags: ["Documentation", "Content Writing", "Technical Writing"],
    pricePaise: 30000,
    deliveryDays: 2
  },
  {
    sellerName: "Karthik Shetty",
    title: "I will edit your college event videos",
    description: "I will edit college event footage into a polished video with clean cuts, captions, music, and transitions.",
    category: "Video",
    tags: ["Video Editing", "Events", "Editing"],
    pricePaise: 70000,
    deliveryDays: 4
  }
];

try {
  await connectDatabase();
  const passwordHash = await bcrypt.hash(demoPassword, 12);
  const usersByName = new Map();

  for (const student of students) {
    const email = `${student.name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/\.$/, "")}@demo.campusgigs`;
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { ...student, email, passwordHash } },
      { new: true, upsert: true, runValidators: true }
    );
    usersByName.set(student.name, user);
  }

  let gigCount = 0;
  for (const gig of gigs) {
    const { sellerName, ...gigData } = gig;
    await Gig.findOneAndUpdate(
      { title: gigData.title },
      {
        $set: {
          ...gigData,
          seller: usersByName.get(sellerName)._id,
          transactionMode: "paid",
          swapDescription: "",
          status: "active"
        }
      },
      { upsert: true, runValidators: true }
    );
    gigCount += 1;
  }

  console.log(`Seeded ${students.length} demo users and ${gigCount} demo gigs.`);
  console.log(`Demo login password: ${demoPassword}`);
} finally {
  await mongoose.disconnect();
}
