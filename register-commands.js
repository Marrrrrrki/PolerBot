
require('dotenv').config();

const { command } = require('./build');

async function registerCommands() {
    const response = await fetch(
        `https://discord.com/api/v10/applications/${process.env.APPLICATION_ID}/commands`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bot ${process.env.DISCORD_TOKEN}`
            },
            body: JSON.stringify([command])
        }
    );

    const data = await response.json();

    if (!response.ok) {
        console.error('Command registration failed:', data);
        return;
    }

    console.log('Successfully registered /action!');
    console.log(data);
}

registerCommands().catch(console.error);
