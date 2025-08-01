const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const e = require('../utils/emojis'); 

function createQueueEmbed(player, page = 1) {
    const queue = player.queue;
    const totalPages = Math.ceil(queue.length / 10) || 1;
    page = Math.max(1, Math.min(page, totalPages)); 

    const start = (page - 1) * 10;
    const end = start + 10;
    const currentQueue = queue.slice(start, end);

    const queueList = currentQueue.map((track, i) =>
        `**${start + i + 1}.** [${track.info.title}](${track.info.uri}) \`[${track.info.isStream ? 'AO VIVO' : new Date(track.info.length).toISOString().slice(14, 19)}]\``
    ).join('\n') || "Nenhuma música na fila.";

    const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle(`${e.queueIcon} Fila de Músicas`)
        .setDescription(
            `**Tocando Agora:** [${player.currentTrack.info.title}](${player.currentTrack.info.uri})\n\n` +
            `${queueList}`
        )
        .setFooter({ text: `Página ${page}/${totalPages} • Total de ${queue.length} músicas na fila.` });

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`queue_prev_${page}`)
            .setLabel('Anterior')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('⬅️')
            .setDisabled(page === 1),
        new ButtonBuilder()
            .setCustomId(`queue_next_${page}`)
            .setLabel('Próximo')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('➡️')
            .setDisabled(page === totalPages)
    );

    return { embeds: [embed], components: [row] };
}

module.exports = {
    createQueueEmbed,
    data: new SlashCommandBuilder()
        .setName('queue')
        .setDescription('Exibe a fila de músicas.'),
    async execute(interaction) {
        const player = interaction.client.poru.players.get(interaction.guild.id);

        if (!player || !player.currentTrack) {
            return interaction.reply({ content: '❌ A fila está vazia!', ephemeral: true });
        }

        const queueMessagePayload = createQueueEmbed(player);
        await interaction.reply(queueMessagePayload);
    },
};