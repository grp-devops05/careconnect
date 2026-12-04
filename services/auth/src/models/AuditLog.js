// AuditLog : actor (ObjectId qui référence User), actorRole (texte), action (texte comme "user.create"), target (texte, par exemple l'id concerné), meta (objet libre), avec timestamps: true.


const mongoose = require('mongoose')

const auditSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, required: true },
  actorRole: { type: String },
  action: { type: String },
  target: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditSchema);
