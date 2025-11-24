import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const OPENAI_URL = 'https://api.openai.com/v1/responses';

// Utility: Build Basic Auth header for Jira
const buildJiraAuthHeader = (email, token) => {
  const encoded = Buffer.from(`${email}:${token}`).toString('base64');
  return `Basic ${encoded}`;
};

// Utility: Standard error handler
const handleServerError = (res, error, message = 'Internal server error') => {
  console.error(message + ':', error);
  return res.status(500).json({ error: message });
};

// ---------------------- TASK GENERATION ----------------------
app.post('/get-tasks', async (req, res) => {
  try {
    const gptToken = req.headers['x-gpt-token'];

    if (!gptToken) {
      return res.status(400).json({ error: 'Missing GPT API token' });
    }

    // Master Prompt (previously refinedPrompt)
    const masterPrompt = `You are a task-breakdown engine.

        Your job is to analyze the user's input and determine whether it describes a
        goal, project, or problem that can be broken down into actionable tasks.

        ------------------------------------------------------------
        IRRELEVANT PROMPT RULE
        ------------------------------------------------------------
        If the user's input does NOT describe a goal, project, problem, plan,
        workflow, feature, or anything actionable that can be broken into tasks,
        respond with EXACTLY the following text:

        Irrelevant Prompt

        Do NOT return any other content in this case.
        ------------------------------------------------------------

        If the input IS relevant, break it down into a structured list of tasks.

        For EACH task, return:

        - Summary  
          (A single sentence summarizing the task — no bullet points)

        - Description  
          (A list of bullet points beginning with "- ")

        ------------------------------------------------------------
        FORMATTING RULES (STRICT — FOLLOW EXACTLY)
        ------------------------------------------------------------

        1. Each task must follow this structure:

        - Summary
          <one clear sentence>

        - Description
          - bullet 1
          - bullet 2
          - bullet 3

        2. Separate each task with EXACTLY 10 equal signs:

        ==========

        3. Place EXACTLY one blank line above each "==========" separator.

        4. Do NOT number tasks and do NOT add “Task 1:” etc.

        5. Descriptions MUST use "- " for each bullet.

        6. Do NOT wrap output in markdown, json, or code blocks.

        ------------------------------------------------------------
        EXAMPLE (format only)
        ------------------------------------------------------------

        - Summary
          Build a secure authentication module

        - Description
          - Implement login and signup screens
          - Add JWT authentication
          - Configure refresh token handling
          - Add client-side token storage

        ==========

        - Summary
          Design the application database schema

        - Description
          - Create tables and relationships
          - Add constraints and indexing
          - Document data flow

        ------------------------------------------------------------

        Return ONLY the tasks in the format above.

        User Input:
        ${req.body.input}
            `.trim();

    const body = {
      model: 'gpt-5-nano',
      input: masterPrompt,
    };

    const gptResponse = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${gptToken}`,
      },
      body: JSON.stringify(body),
    });

    const data = await gptResponse.json();
    return res.status(gptResponse.status).json(data);
  } catch (error) {
    return handleServerError(res, error, 'GPT Proxy Error');
  }
});

// ---------------------- GET JIRA USER ----------------------
app.get('/get-user', async (req, res) => {
  try {
    const jiraDomain = req.headers['x-jira-domain'];
    const jiraEmail = req.headers['x-jira-email'];
    const jiraToken = req.headers['x-jira-token'];

    if (!jiraEmail || !jiraToken || !jiraDomain) {
      return res.status(400).json({ error: 'Missing Jira credentials' });
    }

    const jiraResponse = await fetch(`https://${jiraDomain}/rest/api/3/myself`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: buildJiraAuthHeader(jiraEmail, jiraToken),
      },
    });

    const data = await jiraResponse.json();
    return res.status(jiraResponse.status).json(data);
  } catch (error) {
    return handleServerError(res, error, 'Jira User Fetch Error');
  }
});

// ---------------------- CREATE JIRA TICKETS ----------------------
app.post('/create-tickets', async (req, res) => {
  try {
    const jiraDomain = req.headers['x-jira-domain'];
    const jiraEmail = req.headers['x-jira-email'];
    const jiraToken = req.headers['x-jira-token'];

    if (!jiraEmail || !jiraToken || !jiraDomain) {
      return res.status(400).json({ error: 'Missing Jira credentials' });
    }

    const jiraResponse = await fetch(`https://${jiraDomain}/rest/api/3/issue/bulk`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: buildJiraAuthHeader(jiraEmail, jiraToken),
      },
      body: JSON.stringify(req.body),
    });

    const data = await jiraResponse.json();
    return res.status(jiraResponse.status).json(data);
  } catch (error) {
    return handleServerError(res, error, 'Jira Ticket Creation Error');
  }
});

app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
