const { SlashCommandBuilder } = require('discord.js');
const { skipTrack } = require('../logic/music/skip.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('Pula a música que está tocando.'),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true }); 
        const player = interaction.client.poru.players.get(interaction.guild.id);
        const result = skipTrack(player);
        await interaction.editReply({ content: result.message });
    },
};