require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'segredo-de-desenvolvimento',
    resave: false,
    saveUninitialized: false,
  })
);

function exigirLogin(req, res, next) {
  if (!req.session.usuario) {
    return res.redirect('/login.html');
  }
  next();
}

app.get('/', (req, res) => {
  res.redirect(req.session.usuario ? '/dashboard.html' : '/login.html');
});

app.post('/api/login', async (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha.' });
  }
  try {
    const resultado = await pool.query(
      'SELECT * FROM usuarios WHERE LOWER(email) = $1',
      [email.trim().toLowerCase()]
    );
    const usuario = resultado.rows[0];
    const senhaCorreta = usuario && (await bcrypt.compare(senha, usuario.senha_hash));
    if (!senhaCorreta) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }
    req.session.usuario = {
      id: usuario.id,
      nome: usuario.nome,
      perfil: usuario.perfil,
      empresa_id: usuario.empresa_id,
    };
    res.json({ nome: usuario.nome });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro no servidor. Tente novamente.' });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/me', (req, res) => {
  if (!req.session.usuario) {
    return res.status(401).json({ erro: 'Não autenticado.' });
  }
  res.json(req.session.usuario);
});

app.get('/produtos.html', exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'produtos.html'));
});

app.get('/estoque.html', exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'estoque.html'));
});

app.get('/vendas.html', exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'vendas.html'));
});

app.get('/historico.html', exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'historico.html'));
});

app.get('/dashboard.html', exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/planos.html', exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'planos.html'));
});

app.get('/usuarios.html', exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'usuarios.html'));
});

app.get('/assistente.html', exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'assistente.html'));
});

app.use('/api/produtos', require('./rotas-produtos'));
app.use('/api/estoque', require('./rotas-estoque'));
app.use('/api/vendas', require('./rotas-vendas'));
app.use('/api/alertas', require('./rotas-alertas'));
app.use('/api/historico', require('./rotas-historico'));
app.use('/api/reposicao', require('./rotas-reposicao'));
app.use('/api/dashboard', require('./rotas-dashboard'));
app.use('/api/usuarios', require('./rotas-usuarios'));
app.use('/api/planos', require('./rotas-planos'));
app.use('/api/recuperacao', require('./rotas-recuperacao'));
app.use('/api/exportar', require('./rotas-exportar'));
app.use('/api/estorno', require('./rotas-estorno'));
app.use('/api/ia', require('./rotas-ia'));
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});