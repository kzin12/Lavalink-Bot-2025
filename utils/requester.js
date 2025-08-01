async function getRequesterDetails(track, client) {
    if (!track || !track.requester) {
        return { name: client.user.username, mention: `**Autoplay** ✨` };
    }
    if (track.requester.id) {
        return { name: track.requester.username, mention: `<@${track.requester.id}>` };
    }
    if (typeof track.requester === 'string') {
        try {
            const user = await client.users.fetch(track.requester);
            return { name: user.username, mention: `<@${user.id}>` };
        } catch {
            return { name: "Desconhecido", mention: "Usuário Desconhecido" };
        }
    }
    return { name: "Desconhecido", mention: "Desconhecido" };
}

module.exports = { getRequesterDetails };