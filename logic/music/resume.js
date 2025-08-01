function resumeTrack(player) {
    if (!player || !player.currentTrack) {
        return { success: false, message: 'Não há nada para retomar.' };
    }
    if (!player.isPaused) {
        return { success: false, message: 'A música não está pausada.' };
    }

    player.pause(false);
    return { success: true, message: '▶️ Música retomada.' };
}

module.exports = { resumeTrack };