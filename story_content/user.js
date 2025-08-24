window.InitUserScripts = function()
{
var player = GetPlayer();
var object = player.object;
var once = player.once;
var addToTimeline = player.addToTimeline;
var setVar = player.SetVar;
var getVar = player.GetVar;
var update = player.update;
var pointerX = player.pointerX;
var pointerY = player.pointerY;
var showPointer = player.showPointer;
var hidePointer = player.hidePointer;
var slideWidth = player.slideWidth;
var slideHeight = player.slideHeight;
window.Script1 = function()
{
  (function () {
  // 1) Grab the Storyline player and variables
  var player = GetPlayer();
  var question = (player.GetVar("UserInput") || "").trim();

  // 2) Basic validation and user feedback
  if (!question) {
    player.SetVar("AIResponse", "Please enter a question.");
    return;
  }
  player.SetVar("AIResponse", "Thinking...");

  // 3) CONFIG: Replace with your own API key and model
  // WARNING: Keeping keys in client-side code is insecure; use for testing only.
  var API_KEY = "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"; // <-- replace
  var MODEL = "gpt-5"; // or another model supported by your provider

  // 4) Build the request for an OpenAI-style Chat Completions API
  var url = "https://api.openai.com/v1/chat/completions";
  var payload = {
    model: MODEL,
    messages: [
      { role: "system", content: "You are a helpful educational assistant." },
      { role: "user", content: question }
    ],
    temperature: 0.7,
  };

  // 5) Helper: fetch with timeout so the learner isn’t left waiting forever
  function fetchWithTimeout(resource, options) {
    var controller = new AbortController();
    var id = setTimeout(function () { controller.abort(); }, (options && options.timeout) || 20000);
    return fetch(resource, Object.assign({}, options, { signal: controller.signal }))
      .finally(function () { clearTimeout(id); });
  }

  // 6) Make the API call
  fetchWithTimeout(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + API_KEY
    },
    body: JSON.stringify(payload),
    timeout: 20000
  })
  .then(function (res) {
    if (!res.ok) throw new Error("API error: " + res.status + " " + res.statusText);
    return res.json();
  })
  .then(function (data) {
    var answer = "";
    try {
      // OpenAI chat completions: data.choices[0].message.content
      answer = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "";
      answer = (answer || "").trim();
    } catch (e) {
      // fallback in case of unexpected structure
      answer = "";
    }
    if (!answer) answer = "No answer received.";
    player.SetVar("AIResponse", answer);
  })
  .catch(function (err) {
    // Developer log + learner-friendly message
    console.error("LLM call failed:", err);
    player.SetVar("AIResponse", "Sorry, the AI could not be reached. Please try again.");
  });
})();

}

};
