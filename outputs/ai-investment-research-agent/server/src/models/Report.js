import mongoose from "mongoose";

const sourceSchema = new mongoose.Schema(
  {
    name: String,
    url: String,
    type: String
  },
  { _id: false, typeKey: "$type" }
);

const reportSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, index: true },
    ticker: { type: String, index: true },
    recommendation: { type: String, enum: ["Invest", "Hold", "Avoid"], required: true },
    confidenceScore: { type: Number, min: 0, max: 100, required: true },
    reportMarkdown: { type: String, required: true },
    state: { type: mongoose.Schema.Types.Mixed, required: true },
    bookmarked: { type: Boolean, default: false },
    sources: [sourceSchema],
    tags: [String]
  },
  { timestamps: true }
);

export const Report = mongoose.models.Report || mongoose.model("Report", reportSchema);
