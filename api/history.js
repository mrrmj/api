// api/history.js – returns latest 500 unique records in your required JSON format
const SOURCE_API = "https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json";

export default async function handler(req, res) {
  // Enable CORS and set JSON content type
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // 1. Fetch fresh data from the lottery source
    const url = `${SOURCE_API}?ts=${Date.now()}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
        "Referer": "https://hgnice.biz"
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const raw = await response.json();

    // 2. Extract the list – handle the structure shown in your sample
    const items = raw?.data?.list;
    if (!Array.isArray(items)) throw new Error("Invalid API response");

    // 3. Deduplicate by issueNumber (keep first occurrence – newest)
    const unique = new Map();
    for (const item of items) {
      const issue = item.issueNumber;
      if (!unique.has(issue)) {
        unique.set(issue, {
          issueNumber: issue,
          number: item.number,           // keep as string (like in your sample)
          color: item.color,
          premium: item.premium,
          sum: 0                         // always 0 as in your sample
        });
      }
    }

    // 4. Convert to array, sort descending by issueNumber (newest first)
    let history = Array.from(unique.values());
    history.sort((a, b) => parseInt(b.issueNumber, 10) - parseInt(a.issueNumber, 10));

    // 5. Keep only the latest 500
    const latest500 = history.slice(0, 500);

    // 6. Return JSON exactly as you specified
    const result = {
      data: {
        list: latest500
      },
      code: 0,
      msg: "Succeed",
      msgCode: 0,
      serviceTime: Date.now()
    };
    res.status(200).json(result);
  } catch (err) {
    console.error("History API error:", err);
    res.status(500).json({
      code: -1,
      msg: err.message,
      data: { list: [] }
    });
  }
}
