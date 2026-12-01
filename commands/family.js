
const fs = require('fs');
const path = require('path');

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
            description: 'View the family tree'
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
            return { content: 'You cannot add yourself to your own family relationship!' };
        }

        if (['adopt', 'parent', 'sibling', 'remove'].includes(subcommandName)) {
            if (!targetId) {
                return { content: 'Please select a user.' };
            }

            if (subcommandName === 'adopt') {
                if (family.parents[targetId]) {
                    return { content: 'That user already has a parent recorded.' };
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
                    return { content: 'You already have a parent recorded. Remove that relationship first.' };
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
                    return { content: 'No matching family relationship was found.' };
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
            const entries = [];

            for (const [child, parent] of Object.entries(family.parents)) {
                entries.push(`<@${parent}> -> <@${child}>`);
            }

            return {
                content: entries.length
                    ? `**Family tree**\n${entries.slice(0, 40).join('\n')}`
                    : 'The family tree is currently empty.',
                allowed_mentions: { parse: [] }
            };
        }

        return { content: 'Unknown family command.' };
    }
};
