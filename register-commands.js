
require('dotenv').config();

const commands = [
    {
        name: 'action',
        description: 'Perform an action on someone!',
        type: 1,
        options: [
            {
                type: 1,
                name: 'pancake',
                description: 'Give someone a pancake!',
                options: [
                    {
                        type: 6,
                        name: 'user',
                        description: 'Who should receive the pancake?',
                        required: true
                    }
                ]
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
        console.error('Registration failed:', data);
        return;
    }

    console.log('Successfully registered action commands!');
}

main().catch(console.error);
