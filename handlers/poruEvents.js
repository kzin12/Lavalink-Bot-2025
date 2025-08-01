const { EmbedBuilder } = require("discord.js");
const chalk = require('chalk');
const { createPlayerMessage } = require('../utils/playerMessage.js');

const temporaryMessagesMap = new Map();

async function getTextChannel(client, textChannelId) {
    if (!client || !textChannelId) return null;
    try {
        let channel = client.channels.cache.get(textChannelId);
        if (!channel) channel = await client.channels.fetch(textChannelId).catch(() => null);
        return (channel && typeof channel.send === 'function') ? channel : null;
    } catch { return null; }
}

function registerPoruEvents(client) {
    const poru = client.poru;
    if (!poru) { console.error(chalk.red.bold("[Poru Events] ERRO CRÍTICO: Instância do Poru não encontrada.")); return; }

    poru.on("nodeConnect", (node) => console.log(chalk.green.bold(`[Poru] ✅ Nó Lavalink "${node.name}" conectado!`)));
    poru.on("nodeError", (node, error) => console.error(chalk.red.bold(`[Poru] 🔥 ERRO no nó "${node.name}":`), error));
    poru.on("nodeDisconnect", (node, reason) => console.error(chalk.yellow(`[Poru] 🔌 Nó "${node.name}" desconectado. Motivo: ${reason.reason || "Desconhecido"}`)));

    poru.on("playerCreate", (player) => {
        // player.previousTracks = [];
    });

    poru.on("playerDestroy", (player) => {
        if (player.playingMessageId) { getTextChannel(client, player.playingMessageChannelId).then(ch => ch?.messages.delete(player.playingMessageId).catch(() => {})); }
        temporaryMessagesMap.delete(`${player.guildId}_queueempty`);
    });
    
    poru.on("trackStart", async (player, track) => {
        if (player.lastPlayedTrack && !player.isPreviousCommand) { 
            if (!player.previousTracks) player.previousTracks = [];
            player.previousTracks.push(player.lastPlayedTrack);
            if (player.previousTracks.length > 10) player.previousTracks.shift(); 
        }
        player.isPreviousCommand = false; 
        player.lastPlayedTrack = track;

        const queueEmptyMsg = temporaryMessagesMap.get(`${player.guildId}_queueempty`);
        if (queueEmptyMsg?.deletable) queueEmptyMsg.delete().catch(() => {});
        temporaryMessagesMap.delete(`${player.guildId}_queueempty`);
        
        const playerMessagePayload = await createPlayerMessage(player, client);
        if (!playerMessagePayload) return;

        if (player.playingMessageId) { const oldChannel = await getTextChannel(client, player.playingMessageChannelId); oldChannel?.messages.delete(player.playingMessageId).catch(() => {}); }
        
        const textChannel = await getTextChannel(client, player.textChannel);
        const newMsg = await textChannel?.send(playerMessagePayload);
        if (newMsg) { player.playingMessageId = newMsg.id; player.playingMessageChannelId = newMsg.channel.id; }
    });

    poru.on("trackEnd", (player, track, data) => {
        const reason = data?.reason;
        if (["STOPPED", "REPLACED", "CLEANUP"].includes(reason)) { if (player.playingMessageId) { getTextChannel(client, player.playingMessageChannelId).then(ch => ch?.messages.delete(player.playingMessageId).catch(() => {})); } }
    });
    
    poru.on("queueEnd", async (player) => {
        if (player.get('manuallyStopped')) return;

        if (player.playingMessageId) { getTextChannel(client, player.playingMessageChannelId).then(ch => ch?.messages.delete(player.playingMessageId).catch(() => {})); }
        
        if (player.get('autoplay') && player.lastPlayedTrack) {
            const result = await client.poru.resolve({ query: player.lastPlayedTrack.info.author, requester: client.user, source: "ytsearch" });
            if (!result || !result.tracks?.length) return player.destroy();
            const nextTrack = result.tracks.find(t => t.info.identifier !== player.lastPlayedTrack.info.identifier);
            if (!nextTrack) return player.destroy();
            player.queue.add(nextTrack);
            if (!player.isPlaying && !player.isPaused) await player.play();
        } else {
            const leaveCooldown = 30000;
            const textChannel = await getTextChannel(client, player.textChannel);
            const msg = await textChannel?.send({ embeds: [new EmbedBuilder().setColor("Orange").setDescription(`A fila terminou. Desconectando <t:${Math.round((Date.now() + leaveCooldown) / 1000)}:R>.`)] });
            if (msg) temporaryMessagesMap.set(`${player.guildId}_queueempty`, msg);
            setTimeout(() => {
                temporaryMessagesMap.delete(`${player.guildId}_queueempty`);
                const p = client.poru.players.get(player.guildId);
                if (p && p.isConnected && p.queue.length === 0) p.destroy();
            }, leaveCooldown);
        }
    });

    poru.on("trackError", (player, track, data) => console.error("[Track Error]", data));
    poru.on("trackStuck", (player, track) => {
        const textChannel = getTextChannel(client, player.textChannel);
        textChannel?.send({ embeds: [new EmbedBuilder().setColor("Orange").setDescription(`A música **${track.info.title}** travou e será pulada.`)]});
        player.play();
    });
}

module.exports = { registerPoruEvents };