const { ActivityType, Events, REST, Routes, PermissionsBitField } = require('discord.js');
const chalk = require('chalk');
const { initializePoru } = require('../handlers/poru');
const { registerPoruEvents } = require('../handlers/poruEvents');


async function registerGuildCommands(client, guildId) {
    if (!client.slashCommands || client.slashCommands.size === 0) return;
    const commandsToRegister = client.slashCommands.map(({ run, autocomplete, ...cmd }) => cmd.data).filter(Boolean);
    if (commandsToRegister.length === 0) return;
    const rest = new REST({ version: '10' }).setToken(client.process.env.DISCORD_TOKEN);
    try {
        await rest.put(Routes.applicationGuildCommands(client.user.id, guildId), { body: commandsToRegister });
    } catch (error) {
        console.error(`[Erro Registro Slash] Falha em ${guildId}: ${error.message}`);
    }
}

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        try {
            console.log("--------------------------------");
            console.log(chalk.green(`✅ ${client.user.tag} (${client.user.id}) ESTÁ ONLINE!`));
            console.log(chalk.blue(`[Info] Em ${client.guilds.cache.size} servidor(es).`));
            console.log("--------------------------------");

            initializePoru(client);
            registerPoruEvents(client);

            client.poru.init();
            console.log(chalk.cyan("[Sistema] Poru inicializado e eventos de música registrados."));
            const activities = [
                { name: `Dev: Kazinho`, type: ActivityType.Watching },
            ];
            const setBotActivity = () => {
                const activity = activities[Math.floor(Math.random() * activities.length)];
                client.user.setActivity(activity.name, { type: activity.type });
            };
            setBotActivity();
            setInterval(setBotActivity, 30 * 1000);
            console.log('[Ready] Atividade do bot configurada.');

            console.log('[Registro Slash] Iniciando processo de registro...');
            await Promise.allSettled(client.guilds.cache.map(guild => registerGuildCommands(client, guild.id)));
            console.log(`[Registro Slash] Tentativa de registro concluída.`);
            
            console.log(chalk.greenBright.bold(`[Ready] Bot totalmente operacional!`));

        } catch (error) {
            console.error(chalk.red("❌ ERRO FATAL DENTRO DO EVENTO READY:"), error);
        }
    }
};