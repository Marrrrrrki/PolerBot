
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const dataFolder = path.join(__dirname, '..', 'data');
const dataFile = path.join(dataFolder, 'families.json');

if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, '{}');
}

function loadData() {
    try {
        return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    } catch {
        return {};
    }
}

function saveData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function getFamily(data, scope) {
    if (!data[scope]) {
        data[scope] = {
            parents: {},
            siblings: {}
        };
    }

    data[scope].parents ??= {};
    data[scope].siblings ??= {};

    return data[scope];
}

function addSibling(family, first, second) {
    family.siblings[first] ??= [];
    family.siblings[second] ??= [];

    if (!family.siblings[first].includes(second)) {
        family.siblings[first].push(second);
    }

    if (!family.siblings[second].includes(first)) {
        family.siblings[second].push(first);
    }
}

function removeSibling(family, first, second) {
    family.siblings[first] =
        (family.siblings[first] || []).filter(id => id !== second);

    family.siblings[second] =
        (family.siblings[second] || []).filter(id => id !== first);
}

function escapeXml(value) {
    return String(value).replace(/[<>&"']/g, character => ({
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        '"': '&quot;',
        "'": '&apos;'
    })[character]);
}

async function createFamilyTree(family) {
    const parents = family.parents || {};
    const siblings = family.siblings || {};

    const memberIds = new Set();

    for (const [child, parent] of Object.entries(parents)) {
        memberIds.add(child);
        memberIds.add(parent);
    }

    for (const [member, relatives] of Object.entries(siblings)) {
        memberIds.add(member);

        for (const relative of relatives) {
            memberIds.add(relative);
        }
    }

    if (memberIds.size === 0) {
        return null;
    }

    const members = [...memberIds];

    const generations = {};
    const visiting = new Set();

    function getGeneration(id) {
        if (generations[id] !== undefined) {
            return generations[id];
        }

        if (visiting.has(id)) {
            return 0;
        }

        visiting.add(id);

        const parent = parents[id];

        const generation = parent && memberIds.has(parent)
            ? getGeneration(parent) + 1
            : 0;

        visiting.delete(id);

        generations[id] = generation;
        return generation;
    }

    for (const id of members) {
        getGeneration(id);
    }

    const levels = new Map();

    for (const id of members) {
        const generation = generations[id];

        if (!levels.has(generation)) {
            levels.set(generation, []);
        }

        levels.get(generation).push(id);
    }

    const sortedLevels = [...levels.entries()]
        .sort((a, b) => a[0] - b[0]);

    const cardWidth = 220;
    const cardHeight = 86;
    const horizontalGap = 65;
    const verticalGap = 155;
    const padding = 90;

    const maxMembers = Math.max(
        ...sortedLevels.map(([, ids]) => ids.length)
    );

    const width = Math.max(
        1000,
        padding * 2 + maxMembers * cardWidth +
            Math.max(0, maxMembers - 1) * horizontalGap
    );

    const height = padding * 2 +
        (sortedLevels.length - 1) * verticalGap +
        cardHeight + 70;

    const positions = {};

    sortedLevels.forEach(([generation, ids], levelIndex) => {
        const totalWidth =
            ids.length * cardWidth +
            Math.max(0, ids.length - 1) * horizontalGap;

        const startX = (width - totalWidth) / 2;
        const y = padding + levelIndex * verticalGap;

        ids.forEach((id, index) => {
            positions[id] = {
                x: startX + index * (cardWidth + horizontalGap),
                y,
                generation
            };
        });
    });

    let svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="${width}" height="${height}"
         viewBox="0 0 ${width} ${height}">

        <defs>
            <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#171923"/>
                <stop offset="100%" stop-color="#252b3a"/>
            </linearGradient>
        </defs>

        <rect width="100%" height="100%" fill="url(#background)"/>

        <text x="${width / 2}" y="52"
              text-anchor="middle"
              fill="#ffffff"
              font-family="Arial"
              font-size="32"
              font-weight="bold">
            FAMILY TREE
        </text>
    `;

    // Draw parent-child connections first.
    for (const [child, parent] of Object.entries(parents)) {
        const parentPosition = positions[parent];
        const childPosition = positions[child];

        if (!parentPosition || !childPosition) continue;

        const x1 = parentPosition.x + cardWidth / 2;
        const y1 = parentPosition.y + cardHeight;
        const x2 = childPosition.x + cardWidth / 2;
        const y2 = childPosition.y;

        const middleY = (y1 + y2) / 2;

        svg += `
            <path d="M ${x1} ${y1}
                     V ${middleY}
                     H ${x2}
                     V ${y2}"
                  fill="none"
                  stroke="#8b9bb4"
                  stroke-width="4"
                  stroke-linecap="round"
                  stroke-linejoin="round"/>
        `;
    }

    // Draw sibling connections.
    const drawnPairs = new Set();

    for (const [member, relatives] of Object.entries(siblings)) {
        for (const relative of relatives) {
            const pair = [member, relative].sort().join(':');

            if (drawnPairs.has(pair)) continue;
            drawnPairs.add(pair);

            const first = positions[member];
            const second = positions[relative];

            if (!first || !second) continue;

            const x1 = first.x + cardWidth / 2;
            const y1 = first.y + cardHeight + 12;
            const x2 = second.x + cardWidth / 2;
            const y2 = second.y + cardHeight + 12;

            if (first.generation === second.generation) {
                svg += `
                    <path d="M ${x1} ${y1} H ${x2}"
                          fill="none"
                          stroke="#d6a8ff"
                          stroke-width="3"
                          stroke-dasharray="8 7"/>
                `;
            }
        }
    }

    // Draw member cards.
    for (const id of members) {
        const position = positions[id];

        const x = position.x;
        const y = position.y;

        const label = `Member #${id.slice(-4)}`;

        svg += `
            <rect x="${x}" y="${y}"
                  width="${cardWidth}" height="${cardHeight}"
                  rx="14"
                  fill="#343d52"
                  stroke="#9bbcff"
                  stroke-width="3"/>

            <text x="${x + cardWidth / 2}"
                  y="${y + 37}"
                  text-anchor="middle"
                  fill="#ffffff"
                  font-family="Arial"
                  font-size="22"
                  font-weight="bold">
                ${escapeXml(label)}
            </text>

            <text x="${x + cardWidth / 2}"
                  y="${y + 62}"
                  text-anchor="middle"
                  fill="#b9c7dc"
                  font-family="Arial"
                  font-size="13">
                Discord member
            </text>
        `;
    }

    svg += `
        <text x="${width / 2}" y="${height - 24}"
              text-anchor="middle"
              fill="#9ba8bc"
              font-family="Arial"
              font-size="14">
            Parent-child lines are solid • Sibling lines are dashed
        </text>
    </svg>
    `;

    return sharp(Buffer.from(svg))
        .png()
        .toBuffer();
}

module.exports = {
    name: 'family',
    description: 'Create and manage your Discord family!',

    integration_types: [1],
    contexts: [0, 1, 2],

    options: [
        {
            type: 1,
            name: 'adopt',
            description: 'Adopt someone as your child',
            options: [{
                type: 6,
                name: 'user',
                description: 'Who do you want to adopt?',
                required: true
            }]
        },
        {
            type: 1,
            name: 'parent',
            description: 'Set someone as your parent',
            options: [{
                type: 6,
                name: 'user',
                description: 'Who should be your parent?',
                required: true
            }]
        },
        {
            type: 1,
            name: 'sibling',
            description: 'Add someone as your sibling',
            options: [{
                type: 6,
                name: 'user',
                description: 'Who should be your sibling?',
                required: true
            }]
        },
        {
            type: 1,
            name: 'remove',
            description: 'Remove a family relationship',
            options: [{
                type: 6,
                name: 'user',
                description: 'Who should be removed?',
                required: true
            }]
        },
        {
            type: 1,
            name: 'list',
            description: 'View your family members'
        },
        {
            type: 1,
            name: 'tree',
            description: 'Generate an image of the family tree'
        }
    ],

    async execute(interaction) {
        const scope = interaction.guild_id || 'global';

        const userId = interaction.member?.user?.id ||
            interaction.user?.id;

        const subcommand = interaction.data.options?.[0];
        const subcommandName = subcommand?.name;

        const targetId = subcommand?.options?.find(
            option => option.name === 'user'
        )?.value;

        if (!userId) {
            return { content: 'Could not identify your account.' };
        }

        const data = loadData();
        const family = getFamily(data, scope);

        if (targetId === userId) {
            return {
                content: 'You cannot add yourself to your own family relationship!'
            };
        }

        if (['adopt', 'parent', 'sibling', 'remove'].includes(subcommandName)) {
            if (!targetId) {
                return { content: 'Please select a user.' };
            }

            if (subcommandName === 'adopt') {
                if (family.parents[targetId]) {
                    return {
                        content: 'That user already has a parent recorded.'
                    };
                }

                family.parents[targetId] = userId;
                saveData(data);

                return {
                    content: `<@${userId}> adopted <@${targetId}> as their child!`,
                    allowed_mentions: { users: [userId, targetId] }
                };
            }

            if (subcommandName === 'parent') {
                if (family.parents[userId]) {
                    return {
                        content: 'You already have a parent recorded. Remove that relationship first.'
                    };
                }

                family.parents[userId] = targetId;
                saveData(data);

                return {
                    content: `<@${targetId}> is now recorded as <@${userId}>'s parent!`,
                    allowed_mentions: { users: [userId, targetId] }
                };
            }

            if (subcommandName === 'sibling') {
                addSibling(family, userId, targetId);
                saveData(data);

                return {
                    content: `<@${userId}> and <@${targetId}> are now siblings!`,
                    allowed_mentions: { users: [userId, targetId] }
                };
            }

            if (subcommandName === 'remove') {
                let removed = false;

                if (family.parents[userId] === targetId) {
                    delete family.parents[userId];
                    removed = true;
                }

                if (family.parents[targetId] === userId) {
                    delete family.parents[targetId];
                    removed = true;
                }

                if ((family.siblings[userId] || []).includes(targetId)) {
                    removeSibling(family, userId, targetId);
                    removed = true;
                }

                if (!removed) {
                    return {
                        content: 'No matching family relationship was found.'
                    };
                }

                saveData(data);

                return {
                    content: `The family relationship between <@${userId}> and <@${targetId}> was removed.`,
                    allowed_mentions: { users: [userId, targetId] }
                };
            }
        }

        if (subcommandName === 'list') {
            const parents = family.parents[userId]
                ? [`Parent: <@${family.parents[userId]}>`]
                : [];

            const children = Object.entries(family.parents)
                .filter(([, parent]) => parent === userId)
                .map(([child]) => `Child: <@${child}>`);

            const siblings = (family.siblings[userId] || [])
                .map(sibling => `Sibling: <@${sibling}>`);

            const members = [...parents, ...children, ...siblings];

            return {
                content: members.length
                    ? `**Your family**\n${members.join('\n')}`
                    : 'You do not have any family members recorded yet.',
                allowed_mentions: { parse: [] }
            };
        }

        if (subcommandName === 'tree') {
            const image = await createFamilyTree(family);

            if (!image) {
                return {
                    content: 'The family tree is currently empty. Add some family members first!'
                };
            }

            return {
                familyTreeImage: image
            };
        }

        return { content: 'Unknown family command.' };
    }
};
