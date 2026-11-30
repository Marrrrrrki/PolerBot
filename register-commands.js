
require('dotenv').config();

const commands = [
    {
        name: 'action',
        description: 'Perform an action!',
        type: 1,
        options: [
            {
                type: 1,
                name: 'pancake',
                description: 'Shows a pancake!'
            }
        ],
        integration_types: [1],
        contexts: [0, 1, 2]
    }
];

async function main() {
    const response = await fetch(
        `https://discord.com/api/v10/applications/${process.env.APPLICATION_ID}/commands`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bot ${process.env.DISCORD_TOKEN}`
            },
            body: JSON.stringify(commands)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        console.error(data);
        return;
    }

    console.log('Registered user-install /action pancake!');
}

main().catch(console.error);
