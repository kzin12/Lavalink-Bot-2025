const { SlashCommandBuilder } = require('discord.js');
const { pauseTrack } = require('../logic/music/pause.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pause')
        .setDescription('Pausa a música atual.'),
    async execute(interaction) {
        const player = interaction.client.poru.players.get(interaction.guild.id);
        const result = pauseTrack(player);
        await interaction.reply({ content: result.message, ephemeral: true });
    },
};