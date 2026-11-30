
module.exports = {
    name: 'pancake',
    description: 'Give someone a pancake!',

    options: [
        {
            type: 6,
            name: 'user',
            description: 'Who should receive the pancake?',
            required: true
        }
    ],

    async execute(interaction) {
        const userId = interaction.data.options[0].options
            .find(option => option.name === 'user').value;

        return {
            content: `🥞 **Pancake!** <@${userId}> has received a pancake!`,
            embeds: [
                {
                    image: {
                        url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1200&q=85'
                    }
                }
            ],
            allowed_mentions: {
                users: [userId]
            }
        };
    }
};
