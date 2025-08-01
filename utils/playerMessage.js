const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const e = require('./emojis.js');
const { formatMS_HHMMSS } = require('./formatters.js');
const { getRequesterDetails } = require('./requester.js');

async function createPlayerMessage(player, client) {
    if (!player || !player.currentTrack) return null;

    const track = player.currentTrack;
    const trackInfo = track.info;
    const requesterInfo = await getRequesterDetails(track, client);

    const loopState = player.loop.toUpperCase();
    const loopText = loopState === 'TRACK' ? 'Música' : (loopState === 'QUEUE' ? 'Fila' : 'Nenhum');

    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('music_previous')
            .setLabel('Voltar')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji(e.previousIcon)
            .setDisabled(player.previousTracks.length === 0),

        new ButtonBuilder().setCustomId('music_rewind_10s').setLabel('-10s').setStyle(ButtonStyle.Secondary).setEmoji(e.rewindIcon),
        new ButtonBuilder().setCustomId('music_pause_resume').setLabel(player.isPaused ? 'Tocar' : 'Pausar').setStyle(player.isPaused ? ButtonStyle.Success : ButtonStyle.Secondary).setEmoji(player.isPaused ? e.resumeIcon : e.pauseIcon),
        new ButtonBuilder().setCustomId('music_forward_10s').setLabel('+10s').setStyle(ButtonStyle.Secondary).setEmoji(e.forwardIcon),
        new ButtonBuilder().setCustomId('music_skip').setLabel('Pular').setStyle(ButtonStyle.Primary).setEmoji(e.skipIcon)
    );
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('music_loop').setLabel('Loop').setStyle(loopState !== 'NONE' ? ButtonStyle.Success : ButtonStyle.Secondary).setEmoji(e.loopIcon),
        new ButtonBuilder().setCustomId('music_shuffle').setLabel('Shuffle').setStyle(ButtonStyle.Secondary).setEmoji(e.shuffleIcon),
        new ButtonBuilder().setCustomId('music_stop').setLabel('Parar').setStyle(ButtonStyle.Danger).setEmoji(e.stopIcon),
        new ButtonBuilder().setCustomId('music_queue').setLabel('Fila').setStyle(ButtonStyle.Primary).setEmoji(e.queueIcon),
        new ButtonBuilder().setCustomId('music_autoplay_toggle').setLabel('AutoPlay').setStyle(player.get('autoplay') ? ButtonStyle.Success : ButtonStyle.Secondary).setEmoji(e.autoplayIcon)
    );

    const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle(`${e.musica} Tocando Agora`)
        .setDescription(`**[${trackInfo.title}](${trackInfo.uri})**`)
        .addFields(
            { name: "🎤 Artista", value: `\`${trackInfo.author || "N/A"}\``, inline: true },
            { name: "⌛ Duração", value: `\`${trackInfo.isStream ? "🔴 AO VIVO" : formatMS_HHMMSS(trackInfo.length)}\``, inline: true },
            { name: "👤 Pedido por", value: requesterInfo.mention, inline: false }
        )
        .setThumbnail(trackInfo.artworkUrl)
        .setFooter({ text: `Volume: ${player.volume}% • Loop: ${loopText}` })
        .setTimestamp();
        
    return { embeds: [embed], components: [row1, row2] };
}

module.exports = { createPlayerMessage };