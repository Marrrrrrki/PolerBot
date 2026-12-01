
require('dotenv').config();

const { commandData } = require('./build');

async function registerCommands() {
    if (!process.env.APPLICATION_ID || !process.env.DISCORD_TOKEN) {
        throw new Error('Missing APPLICATION_ID or DISCORD_TOKEN in .env');
    }

    const response = await fetch(
        `https://discord.com/api/v10/applications/${process.env.APPLICATION_ID}/commands`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bot ${process.env.DISCORD_TOKEN}`
            },
            body: JSON.stringify(commandData)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        console.error('Registration failed:', data);
        return;
    }

    console.log('Successfully registered PolerBot commands!');
}

registerCommands().catch(console.error);
