import express from 'express';
import cors from 'cors';
import axios from 'axios';
import nodemailer from 'nodemailer';
import { google } from 'googleapis';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ============================================
// GOOGLE SEARCH API CONFIGURATION
// ============================================
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const GOOGLE_CX = process.env.GOOGLE_CX;

// ============================================
// GMAIL API / NODEMAILER CONFIGURATION
// ============================================
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_CLIENT_ID = process.env.GMAIL_CLIENT_ID;
const GMAIL_CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET;
const GMAIL_REFRESH_TOKEN = process.env.GMAIL_REFRESH_TOKEN;

const OAuth2 = google.auth.OAuth2;
const oauth2Client = new OAuth2(
    GMAIL_CLIENT_ID,
    GMAIL_CLIENT_SECRET,
    "https://developers.google.com/oauthplayground"
);

// We'll set credentials if we have a refresh token
if (GMAIL_REFRESH_TOKEN) {
    oauth2Client.setCredentials({ refresh_token: GMAIL_REFRESH_TOKEN });
}

async function sendGmail({ to, subject, text }) {
    try {
        const accessToken = await oauth2Client.getAccessToken();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                type: 'OAuth2',
                user: GMAIL_USER,
                clientId: GMAIL_CLIENT_ID,
                clientSecret: GMAIL_CLIENT_SECRET,
                refreshToken: GMAIL_REFRESH_TOKEN,
                accessToken: accessToken.token
            }
        });

        const mailOptions = {
            from: `Morocco Market Hub <${GMAIL_USER}>`,
            to,
            subject,
            text
        };

        const result = await transporter.sendMail(mailOptions);
        console.log(`[Gmail] Email sent: ${result.messageId}`);
        return { success: true, messageId: result.messageId };
    } catch (error) {
        console.error(`[Gmail] Error sending email: ${error.message}`);
        throw error;
    }
}

// ============================================
// SEARCH LOGIC
// ============================================
async function searchGoogle(query) {
    try {
        if (GOOGLE_API_KEY === 'AIzaSyATELyQ8FfAb6EeVE_p4boR0RKmTr63vGc') {
            console.warn('[Google] Warning: Using placeholder/invalid API key.');
        }

        const url = `https://www.googleapis.com/customsearch/v1?key=${GOOGLE_API_KEY}&cx=${GOOGLE_CX}&q=${encodeURIComponent(query)}&num=10&gl=ma&cr=countryMA`;
        console.log(`[Google] Searching: ${query}`);

        const { data } = await axios.get(url, { timeout: 10000 });

        const results = (data.items || []).map(item => ({
            title: item.title,
            link: item.link,
            snippet: item.snippet,
            image: item.pagemap?.cse_image?.[0]?.src || item.pagemap?.cse_thumbnail?.[0]?.src,
        }));

        console.log(`[Google] Found ${results.length} results`);
        return { items: results, totalResults: data.searchInformation?.totalResults };
    } catch (error) {
        const errorMsg = error.response?.data?.error?.message || error.message;
        console.error(`[Google] Error: ${errorMsg}`);

        let userFriendlyError = 'Service de recherche momentanément indisponible.';
        if (errorMsg.includes('API key not valid')) {
            userFriendlyError = 'Clé API Google non valide. Veuillez mettre à jour la configuration.';
        } else if (errorMsg.includes('limit for this day')) {
            userFriendlyError = 'Limite quotidienne de recherche atteinte.';
        }

        return { error: userFriendlyError, items: [] };
    }
}

// ============================================
// EXTRACTION LOGIC
// ============================================
import * as cheerio from 'cheerio';

async function extractContactsAndData(url, query) {
    try {
        console.log(`[Extractor] Fetching: ${url}`);
        const { data: html } = await axios.get(url, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.107 Safari/537.36'
            }
        });

        const $ = cheerio.load(html);

        // 1. Extract Contacts
        const emails = html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
        const phones = html.match(/(?:(?:\+|00)212|0)\s*[67](?:[\s.-]*\d){8}/g) || [];

        // 2. Extract Product Data
        const title = $('h1').first().text().trim() || $('title').text().trim() || $('meta[property="og:title"]').attr('content');
        const image = $('meta[property="og:image"]').attr('content') || $('link[rel="image_src"]').attr('href') || $('img').first().attr('src');

        // Try to find price
        const priceMatch = html.match(/\d+[\s,.]?\d*\s*(?:DH|MAD|DHS)/i);
        const price = priceMatch ? priceMatch[0] : null;

        // 3. Relevance check (percentage of query keywords found)
        const keywords = (query || '').toLowerCase().split(' ').filter(k => k.length > 2);
        const text = $('body').text().toLowerCase();
        const matches = keywords.filter(k => text.includes(k));
        const relevance = keywords.length > 0 ? (matches.length / keywords.length) : 0;

        // Clean and unique
        const uniqueEmails = [...new Set(emails.map(e => e.toLowerCase()))];
        const uniquePhones = [...new Set(phones.map(p => p.replace(/[\s.-]/g, '')))];

        // Handle relative image URLs
        let finalImage = image;
        if (image && !image.startsWith('http')) {
            try {
                const base = new URL(url).origin;
                finalImage = new URL(image, base).href;
            } catch (e) { }
        }

        console.log(`[Extractor] Result: ${uniqueEmails.length} emails, ${uniquePhones.length} phones, Rel: ${Math.round(relevance * 100)}%`);

        return {
            emails: uniqueEmails,
            phones: uniquePhones,
            product: { title, image: finalImage, price },
            relevance
        };
    } catch (error) {
        console.error(`[Extractor] Error on ${url}: ${error.message}`);
        return { emails: [], phones: [], product: {}, relevance: 0, error: error.message };
    }
}

// ============================================
// ENDPOINTS
// ============================================

// Search endpoint
app.get('/api/search', async (req, res) => {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: 'Query parameter "q" is required' });

    console.log(`\n========== Searching for: "${q}" ==========`);
    const results = await searchGoogle(q);
    res.json({ query: q, ...results });
});

// Extract endpoint
app.get('/api/extract', async (req, res) => {
    const { url, q } = req.query;
    if (!url) return res.status(400).json({ error: 'Query parameter "url" is required' });

    const contacts = await extractContactsAndData(url, q);
    res.json(contacts);
});

// Send Email endpoint
app.post('/api/send-email', async (req, res) => {
    const { to, subject, text } = req.body;

    if (!to || !subject || !text) {
        return res.status(400).json({ error: 'Missing required fields: to, subject, text' });
    }

    if (!GMAIL_USER || !GMAIL_REFRESH_TOKEN) {
        return res.status(500).json({ error: 'Gmail API not configured on server. Please add credentials in server.js' });
    }

    try {
        const result = await sendGmail({ to, subject, text });
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        googleApiConfigured: GOOGLE_API_KEY !== 'AIzaSyATELyQ8FfAb6EeVE_p4boR0RKmTr63vGc',
        gmailApiConfigured: !!(GMAIL_USER && GMAIL_REFRESH_TOKEN)
    });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Server running at http://localhost:${PORT}`);
    console.log(`📡 Search: http://localhost:${PORT}/api/search?q=your+product`);
    console.log(`📧 Gmail: /api/send-email (POST)`);
});
