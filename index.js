const { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  ActionRowBuilder, 
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionsBitField
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// 🔥 CARGOS QUE PODEM ASSUMIR
const CARGOS_STAFF = [
  '1484272650795880709',
  '1484275813477122278',
  '1484276434586566756',
  '1484273613430460576'
];

client.once('ready', () => {
  console.log(`🔥 Bot online como ${client.user.tag}`);
});

// ================= PAINEL
client.on('messageCreate', async (message) => {

  if (message.author.bot) return;

  if (message.content === '!painel') {

    const embed = new EmbedBuilder()
      .setTitle('📋 Painel de Atendimento')
      .setDescription(`
🎫 **Regras Tickets** 🎫

• **Horário de Atendimento**
Das 08:00 às 00:00, nossa equipe está disponível.
Após esse horário, aguarde um membro da equipe.

• **Abertura de Tickets**
Seja objetivo e evite mensagens irrelevantes.

• **Tempo de Espera**
Tempo máximo: 1 hora.

• **Análise de Provas**
Sem discussões após decisão.

• **Revisão de Punição**
Prazo: até 3 horas.
      `)
      .setColor('#8A2BE2');

    const menu = new StringSelectMenuBuilder()
      .setCustomId('menu_ticket')
      .setPlaceholder('Selecione o tipo de ticket')
      .addOptions([
        { label: 'Suporte Geral', value: 'suporte', emoji: '👤' },
        { label: 'Reembolso', value: 'reembolso', emoji: '💸' },
        { label: 'Instalação', value: 'instalacao', emoji: '⚙️' },
        { label: 'Dúvidas', value: 'duvidas', emoji: '❓' }
      ]);

    message.channel.send({
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(menu)]
    });
  }

});

// ================= INTERAÇÕES
client.on('interactionCreate', async (interaction) => {

  // ================= CRIAR TICKET
  if (interaction.isStringSelectMenu() && interaction.customId === 'menu_ticket') {

    const tipo = interaction.values[0];

    const canal = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel] }
      ]
    });

    const embed = new EmbedBuilder()
      .setTitle('🎟️ TICKET DE SUPORTE')
      .setDescription(`
👤 **Usuário:** ${interaction.user}
📂 **Tipo:** ${tipo}

Seja bem-vindo ao painel de controle deste ticket.

Dependendo do horário, o atendimento pode demorar um pouco.

Em breve um atendente irá lhe atender.
Peço que tenha paciência.
      `)
      .setColor('#8A2BE2')
      .setThumbnail('https://media.discordapp.net/attachments/1482528899903782932/1484254280088027216/file_000000008530720eb8922a615208f883.png');

    const assumir = new ButtonBuilder()
      .setCustomId('assumir')
      .setLabel('Assumir Ticket')
      .setStyle(ButtonStyle.Success);

    const sair = new ButtonBuilder()
      .setCustomId('sair')
      .setLabel('Sair do Ticket')
      .setStyle(ButtonStyle.Secondary);

    const finalizar = new ButtonBuilder()
      .setCustomId('finalizar')
      .setLabel('Finalizar Ticket')
      .setStyle(ButtonStyle.Danger);

    await canal.send({
      content: `${interaction.user}`,
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(assumir, sair, finalizar)]
    });

    interaction.reply({
      content: `✅ Ticket criado: ${canal}`,
      ephemeral: true
    });
  }

  // ================= ASSUMIR
  if (interaction.isButton() && interaction.customId === 'assumir') {

    const membro = interaction.member;

    const pode = membro.roles.cache.some(role =>
      CARGOS_STAFF.includes(role.id)
    );

    if (!pode) {
      return interaction.reply({
        content: '❌ Você não pode assumir!',
        ephemeral: true
      });
    }

    if (interaction.channel.topic === 'assumido') {
      return interaction.reply({
        content: '❌ Já foi assumido!',
        ephemeral: true
      });
    }

    await interaction.channel.setTopic('assumido');

    await interaction.channel.send(`✅ ${interaction.user} assumiu o ticket.`);

    interaction.reply({
      content: '✔️ Ticket assumido!',
      ephemeral: true
    });
  }

  // ================= SAIR
  if (interaction.isButton() && interaction.customId === 'sair') {

    await interaction.channel.permissionOverwrites.edit(interaction.user.id, {
      ViewChannel: false
    });

    interaction.reply({
      content: '🚪 Você saiu do ticket!',
      ephemeral: true
    });
  }

  // ================= FINALIZAR
  if (interaction.isButton() && interaction.customId === 'finalizar') {

    await interaction.reply({
      content: '❌ Finalizando ticket...',
      ephemeral: true
    });

    setTimeout(() => {
      interaction.channel.delete().catch(() => {});
    }, 2000);
  }

});

client.login(process.env.TOKEN);
