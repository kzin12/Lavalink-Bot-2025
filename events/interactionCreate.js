const buttonHandler = require('../handlers/buttons');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        if (interaction.isChatInputCommand()) {
            const command = interaction.client.commands.get(interaction.commandName);
            if (!command) {
                console.error(`Comando não encontrado: ${interaction.commandName}`);
                return;
            }

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(`Erro executando o comando '${interaction.commandName}':`, error);

                if (interaction.deferred || interaction.replied) {
                    await interaction.editReply({ content: '❌ Ocorreu um erro ao executar este comando!', ephemeral: true });
                } else {
                    await interaction.reply({ content: '❌ Ocorreu um erro crítico ao iniciar este comando!', ephemeral: true });
                }
            }
        } else if (interaction.isButton()) {
            buttonHandler(interaction);
        }
    },
};