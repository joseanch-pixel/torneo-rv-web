import React, { useState, useMemo } from 'react';
import {
  Trophy, Users, Tv, ShieldCheck, Calendar, CheckCircle2,
  Shuffle, MapPin, Clock, CreditCard, Award, PlusCircle,
  AlertCircle, DollarSign, Package, MessageSquare, Share2,
  CalendarPlus, Trash2, KeyRound, LogOut, ArrowRight, ExternalLink
} from 'lucide-react';

// ============================================================================
// 1. DATOS REALES EXTRAÍDOS DE "Torneo de Pádel RV 26_27.xlsx"
// ============================================================================

const TOURNAMENT_INFO = {
  name: 'III Torneo de Pádel RV',
  club: 'Pistas RV',
  courtName: 'Center Court RV',
  adminCode: 'RV-ADMIN26',
  maxTeams: 40,
  entryFee: 7, // 7€ por pareja
  currency: '€',
  courts: ['Center Court RV'],
  ballsCost: 125, // 24 + 10 botes = 34 botes (125€)
  ballsCount: 34,
  stripePaymentUrl: 'https://buy.stripe.com/4gM9AU4QMaGXb2xa8m93y07',
};

const CATEGORIES = ['Avanzado', 'Intermedio', 'Principiante'];

const DAYS_OF_WEEK = [
  { id: '2026-12-07', label: 'Lun 07 Dic', short: 'Lun 07' },
  { id: '2026-12-08', label: 'Mar 08 Dic', short: 'Mar 08' },
  { id: '2026-12-09', label: 'Mié 09 Dic', short: 'Mié 09' },
  { id: '2026-12-10', label: 'Jue 10 Dic', short: 'Jue 10' },
  { id: '2026-12-11', label: 'Vie 11 Dic', short: 'Vie 11' },
  { id: '2026-12-12', label: 'Sáb 12 Dic', short: 'Sáb 12' },
  { id: '2026-12-13', label: 'Dom 13 Dic', short: 'Dom 13' },
];

// Franjas de 08:00 a 00:00 en bloques de 1h 30m (último turno a las 22:30)
const TIME_SLOTS = [
  { start: '08:00', end: '09:30' },
  { start: '09:30', end: '11:00' },
  { start: '11:00', end: '12:30' },
  { start: '12:30', end: '14:00' },
  { start: '14:00', end: '15:30' },
  { start: '15:30', end: '17:00' },
  { start: '17:00', end: '18:30' },
  { start: '18:30', end: '20:00' },
  { start: '20:00', end: '21:30' },
  { start: '21:30', end: '23:00' },
  { start: '22:30', end: '00:00' },
];

// 34 Parejas reales con código único de acceso individual
const INITIAL_TEAMS = [
  // --- CATEGORÍA AVANZADO (12 Parejas) ---
  { id: 'av-1', accessCode: 'RV-AV01', teamName: 'Los payos de la Rv', category: 'Avanzado', group: 'Único', player1: 'Eduardo Chacón Ridaura', player2: 'Germán Martín', phone: '689695405', paid: true, obs: '', baseStats: { pg: 9, pp: 0, pj: 9, sg: 18, sp: 3, jf: 120, jc: 51, penalty: 0 } },
  { id: 'av-2', accessCode: 'RV-AV02', teamName: 'Vizcaino Del Nido', category: 'Avanzado', group: 'Único', player1: 'Luis Merino Gonzalez', player2: 'Daniel Delgado Iglesias', phone: '692335122', paid: true, obs: '', baseStats: { pg: 7, pp: 1, pj: 8, sg: 14, sp: 4, jf: 106, jc: 76, penalty: 0 } },
  { id: 'av-3', accessCode: 'RV-AV03', teamName: 'Erra y Juan Beato', category: 'Avanzado', group: 'Único', player1: 'Tiago Louzan', player2: 'Antonio Montero', phone: '602246852', paid: true, obs: '', baseStats: { pg: 7, pp: 3, pj: 10, sg: 15, sp: 7, jf: 127, jc: 116, penalty: 0 } },
  { id: 'av-4', accessCode: 'RV-AV04', teamName: 'Tocayos', category: 'Avanzado', group: 'Único', player1: 'Guillermo Almagro', player2: 'Guillermo Aguilera', phone: '652213268', paid: true, obs: '🏅', baseStats: { pg: 6, pp: 3, pj: 9, sg: 15, sp: 7, jf: 108, jc: 92, penalty: 0 } },
  { id: 'av-5', accessCode: 'RV-AV05', teamName: 'La 319', category: 'Avanzado', group: 'Único', player1: 'Rodrigo Medina', player2: 'Alberto Vidal', phone: '610089068', paid: true, obs: 'Antonio no meterá ningún remate', baseStats: { pg: 6, pp: 3, pj: 9, sg: 13, sp: 6, jf: 104, jc: 93, penalty: -3 } },
  { id: 'av-6', accessCode: 'RV-AV06', teamName: 'Pereira y guti', category: 'Avanzado', group: 'Único', player1: 'Noah Mori Gonzalez', player2: 'Eduardo Martin', phone: '644946558', paid: true, obs: 'Ola antonio dame un euro', baseStats: { pg: 3, pp: 5, pj: 8, sg: 8, sp: 12, jf: 87, jc: 76, penalty: 0 } },
  { id: 'av-7', accessCode: 'RV-AV07', teamName: 'Cuello y Terapia', category: 'Avanzado', group: 'Único', player1: 'Juan Pastor Becerra', player2: 'Juanma Bote Barrera', phone: '644978732', paid: true, obs: 'Ninguna muchas gracias', baseStats: { pg: 4, pp: 3, pj: 7, sg: 10, sp: 8, jf: 79, jc: 74, penalty: -5 } },
  { id: 'av-8', accessCode: 'RV-AV08', teamName: 'Smash Girls', category: 'Avanzado', group: 'Único', player1: 'Alba Rivera Dominguez', player2: 'Sofía Sollero Arjona', phone: '645466541', paid: true, obs: '', baseStats: { pg: 2, pp: 7, pj: 9, sg: 7, sp: 14, jf: 60, jc: 78, penalty: -5 } },
  { id: 'av-9', accessCode: 'RV-AV09', teamName: 'duo aura', category: 'Avanzado', group: 'Único', player1: 'Nacho Molina Martínez', player2: 'Felix Ropero Romera', phone: '681045015', paid: true, obs: '', baseStats: { pg: 0, pp: 8, pj: 8, sg: 1, sp: 14, jf: 36, jc: 88, penalty: -2 } },
  { id: 'av-10', accessCode: 'RV-AV10', teamName: 'Comando Tagarnina', category: 'Avanzado', group: 'Único', player1: 'Manuel Mataran Martinez', player2: 'Marcos Ojeda Alvarez', phone: '682330588', paid: true, obs: 'Manuel es un chico con necesidades especiales', baseStats: { pg: 0, pp: 2, pj: 2, sg: 0, sp: 4, jf: 11, jc: 24, penalty: -6 } },
  { id: 'av-11', accessCode: 'RV-AV11', teamName: 'PALCO VIP', category: 'Avanzado', group: 'Único', player1: 'Nicolás Estrada Ortega', player2: 'Grueso', phone: '633880470', paid: true, obs: 'Venimos a ganar', baseStats: { pg: 0, pp: 4, pj: 4, sg: 0, sp: 8, jf: 25, jc: 49, penalty: -6 } },
  { id: 'av-12', accessCode: 'RV-AV12', teamName: 'El payo y el gitano', category: 'Avanzado', group: 'Único', player1: 'Pepe Serrano Baro', player2: 'Gonzalo Pérez Gurría', phone: '697493520', paid: true, obs: '', baseStats: { pg: 0, pp: 4, pj: 4, sg: 0, sp: 8, jf: 25, jc: 48, penalty: -6 } },

  // --- CATEGORÍA INTERMEDIO - GRUPO A (7 Parejas) ---
  { id: 'int-a1', accessCode: 'RV-IA01', teamName: 'Melilla y el morito', category: 'Intermedio', group: 'A', player1: 'Pablo Barceló Jiménez', player2: 'Javier Fernández Viso', phone: '650854388', paid: true, obs: '', baseStats: { pg: 5, pp: 0, pj: 5, sg: 10, sp: 1, jf: 65, jc: 32, penalty: -2 } },
  { id: 'int-a2', accessCode: 'RV-IA02', teamName: 'Mari y Juana', category: 'Intermedio', group: 'A', player1: 'Sofia Cobos Rodriguez', player2: 'Carla Lopez Quevedo', phone: '622703985', paid: true, obs: '', baseStats: { pg: 4, pp: 1, pj: 5, sg: 10, sp: 4, jf: 70, jc: 42, penalty: -4 } },
  { id: 'int-a3', accessCode: 'RV-IA03', teamName: 'Corre tú que yo miro', category: 'Intermedio', group: 'A', player1: 'Alba Pulido Adamuz', player2: 'Daniel Gutiérrez Montaño', phone: '640311056', paid: true, obs: '', baseStats: { pg: 2, pp: 4, pj: 6, sg: 6, sp: 8, jf: 41, jc: 46, penalty: 0 } },
  { id: 'int-a4', accessCode: 'RV-IA04', teamName: 'Los Secuaces', category: 'Intermedio', group: 'A', player1: 'Alberto Macarro', player2: 'Mario Pérez', phone: '697330331', paid: true, obs: 'de badajoz pal mundo', baseStats: { pg: 2, pp: 3, pj: 5, sg: 4, sp: 6, jf: 30, jc: 43, penalty: -2 } },
  { id: 'int-a5', accessCode: 'RV-IA05', teamName: 'Extremadamente chinas', category: 'Intermedio', group: 'A', player1: 'Maria Lupiani', player2: 'Carmen Gallego', phone: '633724926', paid: true, obs: '', baseStats: { pg: 2, pp: 3, pj: 5, sg: 4, sp: 8, jf: 29, jc: 45, penalty: -2 } },
  { id: 'int-a6', accessCode: 'RV-IA06', teamName: 'Padelachos', category: 'Intermedio', group: 'A', player1: 'Juan Renginfo', player2: 'Jose Mario Burtila', phone: '643466924', paid: true, obs: '', baseStats: { pg: 0, pp: 5, pj: 5, sg: 2, sp: 10, jf: 35, jc: 67, penalty: -2 } },
  { id: 'int-a7', accessCode: 'RV-IA07', teamName: 'Madured', category: 'Intermedio', group: 'A', player1: 'Sebastián Gómez', player2: 'Lorenzo mulero', phone: '662481626', paid: true, obs: '', baseStats: { pg: 0, pp: 1, pj: 1, sg: 2, sp: 0, jf: 12, jc: 3, penalty: -8 } },

  // --- CATEGORÍA INTERMEDIO - GRUPO B (8 Parejas) ---
  { id: 'int-b1', accessCode: 'RV-IB01', teamName: 'Chorizo de Teror', category: 'Intermedio', group: 'B', player1: 'María Puig Gómez', player2: 'José Angel Limones Navarro', phone: '602218790', paid: true, obs: '', baseStats: { pg: 3, pp: 3, pj: 6, sg: 6, sp: 6, jf: 49, jc: 52, penalty: 0 } },
  { id: 'int-b2', accessCode: 'RV-IB02', teamName: 'Net n yahu', category: 'Intermedio', group: 'B', player1: 'Jaime Guerrero', player2: 'José Carrasco', phone: '611159411', paid: true, obs: '', baseStats: { pg: 3, pp: 1, pj: 4, sg: 7, sp: 2, jf: 48, jc: 26, penalty: -8 } },
  { id: 'int-b3', accessCode: 'RV-IB03', teamName: 'Fallas de Tarifa', category: 'Intermedio', group: 'B', player1: 'Patricia Server', player2: 'Andrea Muñoz', phone: '644816671', paid: true, obs: '', baseStats: { pg: 2, pp: 1, pj: 3, sg: 4, sp: 3, jf: 30, jc: 25, penalty: -6 } },
  { id: 'int-b4', accessCode: 'RV-IB04', teamName: 'Los pablillos de pardo', category: 'Intermedio', group: 'B', player1: 'Diego Pardo de la Rosa', player2: 'Pablo Reguero Samino', phone: '605303367', paid: true, obs: 'JACHS TE AMO', baseStats: { pg: 2, pp: 2, pj: 4, sg: 5, sp: 5, jf: 29, jc: 31, penalty: -6 } },
  { id: 'int-b5', accessCode: 'RV-IB05', teamName: 'Los padelpuesta', category: 'Intermedio', group: 'B', player1: 'Luis Martínez Cañavate', player2: 'Pablo García Lomas Berlanga', phone: '634758781', paid: true, obs: 'Que vamos a ganar', baseStats: { pg: 2, pp: 0, pj: 2, sg: 4, sp: 1, jf: 28, jc: 14, penalty: -8 } },
  { id: 'int-b6', accessCode: 'RV-IB06', teamName: 'Carril Gayumbas', category: 'Intermedio', group: 'B', player1: 'Fernando López', player2: 'Francisco Moreno', phone: '650815335', paid: true, obs: '', baseStats: { pg: 0, pp: 1, pj: 1, sg: 1, sp: 2, jf: 11, jc: 14, penalty: -8 } },
  { id: 'int-b7', accessCode: 'RV-IB07', teamName: 'Los churretosos', category: 'Intermedio', group: 'B', player1: 'Javier Díaz García', player2: 'Marino Berrio Sánchez', phone: '644540698', paid: true, obs: '', baseStats: { pg: 0, pp: 1, pj: 1, sg: 1, sp: 2, jf: 11, jc: 16, penalty: -8 } },
  { id: 'int-b8', accessCode: 'RV-IB08', teamName: 'María y Alberto', category: 'Intermedio', group: 'B', player1: 'María Bazaga Bueso', player2: 'Alberto Rodríguez Rodríguez', phone: '676206507', paid: true, obs: '', baseStats: { pg: 0, pp: 3, pj: 3, sg: 0, sp: 6, jf: 15, jc: 36, penalty: -8 } },

  // --- CATEGORÍA PRINCIPIANTE (7 Parejas) ---
  { id: 'pri-1', accessCode: 'RV-PR01', teamName: 'Furbolleras', category: 'Principiante', group: 'Único', player1: 'Eduardo Calatayud', player2: 'Jara Fúnez', phone: '605344334', paid: true, obs: '', baseStats: { pg: 4, pp: 0, pj: 4, sg: 8, sp: 0, jf: 48, jc: 7, penalty: -2 } },
  { id: 'pri-2', accessCode: 'RV-PR02', teamName: 'Paco de Lucía', category: 'Principiante', group: 'Único', player1: 'María Palacio González', player2: 'Erick Martínez Alaniz', phone: '623 32 98 81', paid: true, obs: '', baseStats: { pg: 3, pp: 1, pj: 4, sg: 6, sp: 2, jf: 39, jc: 26, penalty: 0 } },
  { id: 'pri-3', accessCode: 'RV-PR03', teamName: 'DPM', category: 'Principiante', group: 'Único', player1: 'pelusa', player2: 'maria tejon', phone: '671451076', paid: true, obs: '', baseStats: { pg: 2, pp: 2, pj: 4, sg: 5, sp: 5, jf: 35, jc: 39, penalty: 0 } },
  { id: 'pri-4', accessCode: 'RV-PR04', teamName: 'gemar', category: 'Principiante', group: 'Único', player1: 'maria barroso', player2: 'gema jimenez', phone: '677984893', paid: false, obs: 'Pendiente confirmar pago (Columna 2 = False)', baseStats: { pg: 0, pp: 0, pj: 0, sg: 0, sp: 0, jf: 0, jc: 0, penalty: 0 } },
  { id: 'pri-5', accessCode: 'RV-PR05', teamName: 'Iván', category: 'Principiante', group: 'Único', player1: 'Fabio García García-Moreno', player2: 'Iván Parra González', phone: '640582657', paid: true, obs: 'Uno tiene horario de mañana y el otro de tarde', baseStats: { pg: 0, pp: 0, pj: 0, sg: 0, sp: 0, jf: 0, jc: 0, penalty: 0 } },
  { id: 'pri-6', accessCode: 'RV-PR06', teamName: 'Magdalenas y toros', category: 'Principiante', group: 'Único', player1: 'Diana Rodríguez Toro', player2: 'Candela Guardiola Magdaleno', phone: '649034992', paid: true, obs: '', baseStats: { pg: 0, pp: 3, pj: 3, sg: 0, sp: 6, jf: 9, jc: 36, penalty: -2 } },
  { id: 'pri-7', accessCode: 'RV-PR07', teamName: 'xavi', category: 'Principiante', group: 'Único', player1: 'isabel pozuelo', player2: 'alba herrero', phone: '647604300', paid: true, obs: '', baseStats: { pg: 0, pp: 3, pj: 3, sg: 1, sp: 5, jf: 12, jc: 39, penalty: -2 } },
];

// Partidos programados iniciales (todos en Center Court RV con franjas de 1h 30m)
const INITIAL_MATCHES = [
  // AVANZADO
  { id: 'm-av-live', category: 'Avanzado', stage: 'GROUP', group: 'Único', team1Id: 'av-1', team2Id: 'av-2', court: 'Center Court RV', date: '2026-12-07', time: '18:30', status: 'LIVE', sets: [[6, 4], [4, 4]], liveScore: ['40', '30'], winnerId: null },
  { id: 'm-av-2', category: 'Avanzado', stage: 'GROUP', group: 'Único', team1Id: 'av-3', team2Id: 'av-4', court: 'Center Court RV', date: '2026-12-07', time: '20:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-av-3', category: 'Avanzado', stage: 'GROUP', group: 'Único', team1Id: 'av-5', team2Id: 'av-6', court: 'Center Court RV', date: '2026-12-08', time: '17:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-av-4', category: 'Avanzado', stage: 'GROUP', group: 'Único', team1Id: 'av-7', team2Id: 'av-8', court: 'Center Court RV', date: '2026-12-09', time: '18:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-av-sf1', category: 'Avanzado', stage: 'SEMIFINAL', bracketSlot: 1, team1Id: 'av-1', team2Id: 'av-4', court: 'Center Court RV', date: '2026-12-12', time: '18:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-av-sf2', category: 'Avanzado', stage: 'SEMIFINAL', bracketSlot: 2, team1Id: 'av-2', team2Id: 'av-3', court: 'Center Court RV', date: '2026-12-12', time: '20:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-av-fin', category: 'Avanzado', stage: 'FINAL', bracketSlot: 1, team1Id: null, team2Id: null, court: 'Center Court RV', date: '2026-12-13', time: '20:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },

  // INTERMEDIO (Grupo A y Grupo B)
  { id: 'm-int-1', category: 'Intermedio', stage: 'GROUP', group: 'A', team1Id: 'int-a1', team2Id: 'int-a2', court: 'Center Court RV', date: '2026-12-07', time: '17:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-int-2', category: 'Intermedio', stage: 'GROUP', group: 'B', team1Id: 'int-b1', team2Id: 'int-b2', court: 'Center Court RV', date: '2026-12-07', time: '21:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-int-3', category: 'Intermedio', stage: 'GROUP', group: 'A', team1Id: 'int-a3', team2Id: 'int-a4', court: 'Center Court RV', date: '2026-12-08', time: '18:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-int-4', category: 'Intermedio', stage: 'GROUP', group: 'B', team1Id: 'int-b3', team2Id: 'int-b4', court: 'Center Court RV', date: '2026-12-08', time: '20:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-int-sf1', category: 'Intermedio', stage: 'SEMIFINAL', bracketSlot: 1, team1Id: 'int-a1', team2Id: 'int-b2', court: 'Center Court RV', date: '2026-12-12', time: '15:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-int-sf2', category: 'Intermedio', stage: 'SEMIFINAL', bracketSlot: 2, team1Id: 'int-b1', team2Id: 'int-a2', court: 'Center Court RV', date: '2026-12-12', time: '17:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-int-fin', category: 'Intermedio', stage: 'FINAL', bracketSlot: 1, team1Id: null, team2Id: null, court: 'Center Court RV', date: '2026-12-13', time: '18:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },

  // PRINCIPIANTE
  { id: 'm-pri-1', category: 'Principiante', stage: 'GROUP', group: 'Único', team1Id: 'pri-1', team2Id: 'pri-2', court: 'Center Court RV', date: '2026-12-07', time: '15:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-pri-2', category: 'Principiante', stage: 'GROUP', group: 'Único', team1Id: 'pri-3', team2Id: 'pri-5', court: 'Center Court RV', date: '2026-12-08', time: '21:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-pri-sf1', category: 'Principiante', stage: 'SEMIFINAL', bracketSlot: 1, team1Id: 'pri-1', team2Id: 'pri-3', court: 'Center Court RV', date: '2026-12-12', time: '12:30', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-pri-sf2', category: 'Principiante', stage: 'SEMIFINAL', bracketSlot: 2, team1Id: 'pri-2', team2Id: 'pri-5', court: 'Center Court RV', date: '2026-12-12', time: '14:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
  { id: 'm-pri-fin', category: 'Principiante', stage: 'FINAL', bracketSlot: 1, team1Id: null, team2Id: null, court: 'Center Court RV', date: '2026-12-13', time: '17:00', status: 'SCHEDULED', sets: [], liveScore: ['0', '0'], winnerId: null },
];

// ============================================================================
// 2. MOTOR DE CLASIFICACIÓN (ESTADÍSTICAS EXCEL + NUEVOS ACTAS)
// ============================================================================

function computeStandings(category, groupFilter, teams, matches) {
  const filteredTeams = teams.filter(
    (t) => t.category === category && (!groupFilter || t.group === groupFilter)
  );

  const newFinishedMatches = matches.filter(
    (m) =>
      m.category === category &&
      m.stage === 'GROUP' &&
      m.status === 'FINISHED' &&
      (!groupFilter || m.group === groupFilter)
  );

  const rows = filteredTeams.map((team) => {
    const b = team.baseStats || { pg: 0, pp: 0, pj: 0, sg: 0, sp: 0, jf: 0, jc: 0, penalty: 0 };
    let pg = b.pg;
    let pp = b.pp;
    let pj = b.pj;
    let sg = b.sg;
    let sp = b.sp;
    let jf = b.jf;
    let jc = b.jc;

    newFinishedMatches.forEach((m) => {
      if (m.team1Id !== team.id && m.team2Id !== team.id) return;
      const isT1 = m.team1Id === team.id;
      pj += 1;

      m.sets.forEach(([s1, s2]) => {
        const myG = isT1 ? s1 : s2;
        const oppG = isT1 ? s2 : s1;
        jf += myG;
        jc += oppG;
        if (myG > oppG) sg += 1;
        else sp += 1;
      });

      if (m.winnerId === team.id) pg += 1;
      else pp += 1;
    });

    const ptsClasificacion = pg * 3;
    const ptsTotales = ptsClasificacion + (b.penalty || 0);
    const diffGames = jf - jc;
    const diffSets = sg - sp;

    return {
      team,
      pg,
      pp,
      pj,
      sg,
      sp,
      jf,
      jc,
      diffGames,
      diffSets,
      ptsClasificacion,
      penalty: b.penalty || 0,
      ptsTotales,
    };
  });

  return rows.sort(
    (a, b) =>
      b.ptsTotales - a.ptsTotales ||
      b.pg - a.pg ||
      b.diffSets - a.diffSets ||
      b.diffGames - a.diffGames
  );
}

function advanceKnockout(matches, category) {
  const catMatches = matches.filter((m) => m.category === category);
  const sf1 = catMatches.find((m) => m.stage === 'SEMIFINAL' && m.bracketSlot === 1);
  const sf2 = catMatches.find((m) => m.stage === 'SEMIFINAL' && m.bracketSlot === 2);

  return matches.map((m) => {
    if (m.category === category && m.stage === 'FINAL') {
      return {
        ...m,
        team1Id: sf1?.winnerId || m.team1Id,
        team2Id: sf2?.winnerId || m.team2Id,
      };
    }
    return m;
  });
}

// ============================================================================
// 3. COMPONENTE PRINCIPAL DE LA APLICACIÓN
// ============================================================================

export default function App() {
  const [viewMode, setViewMode] = useState('WELCOME');
  const [welcomeTab, setWelcomeTab] = useState('LOGIN');
  const [selectedCategory, setSelectedCategory] = useState('Avanzado');
  const [playerTab, setPlayerTab] = useState('RESUMEN');
  const [adminTab, setAdminTab] = useState('PARTIDOS');

  const [teams, setTeams] = useState(() => {
    try {
      const saved = localStorage.getItem('rv_torneo_teams_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      // Ignorar errores de almacenamiento privado
    }
    return INITIAL_TEAMS;
  });

  const [matches, setMatches] = useState(() => {
    try {
      const saved = localStorage.getItem('rv_torneo_matches_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      // Ignorar errores de almacenamiento privado
    }
    return INITIAL_MATCHES;
  });

  React.useEffect(() => {
    try {
      localStorage.setItem('rv_torneo_teams_v3', JSON.stringify(teams));
    } catch (err) {
      // Ignorar
    }
  }, [teams]);

  React.useEffect(() => {
    try {
      localStorage.setItem('rv_torneo_matches_v3', JSON.stringify(matches));
    } catch (err) {
      // Ignorar
    }
  }, [matches]);

  const [selectedTeamId, setSelectedTeamId] = useState('av-1');
  const [selectedDate, setSelectedDate] = useState('2026-12-07');

  // Autenticación por código único de pareja o código maestro de Administrador
  const [authenticatedTeamId, setAuthenticatedTeamId] = useState(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Buscador de resultados publicados en Admin Club
  const [adminResultsSearch, setAdminResultsSearch] = useState('');

  // Formulario "Añadir resultado" en la App del Jugador
  const [playerResultForm, setPlayerResultForm] = useState({
    matchId: 'NEW',
    opponentId: '',
    date: '2026-12-07',
    time: '18:30',
    s1a: 6,
    s1b: 4,
    s2a: 6,
    s2b: 3,
    hasSet3: false,
    s3a: 10,
    s3b: 8,
  });

  // Flujo público de Inscripción + Pago Stripe en Pantalla de Bienvenida
  const [publicReg, setPublicReg] = useState({
    category: 'Avanzado',
    teamName: '',
    player1: '',
    player2: '',
    phone: '',
    obs: '',
  });
  const [pendingStripeTeam, setPendingStripeTeam] = useState(null);
  const [issuedCodeTeam, setIssuedCodeTeam] = useState(null);

  // Modal de Reserva de Pista (Center Court RV)
  const [bookingModal, setBookingModal] = useState(null);
  const [selectedOpponentId, setSelectedOpponentId] = useState('');
  const [lastBookingConfirmation, setLastBookingConfirmation] = useState(null);

  // Modal de carga de acta (Admin)
  const [editingMatch, setEditingMatch] = useState(null);
  const [scoreForm, setScoreForm] = useState({
    s1a: 6, s1b: 3, s2a: 6, s2b: 4, hasSet3: false, s3a: 10, s3b: 7,
  });

  // Formulario de inscripción rápida en Admin
  const [regForm, setRegForm] = useState({
    teamName: '',
    category: 'Avanzado',
    group: 'A',
    player1: '',
    player2: '',
    phone: '',
    obs: '',
  });

  const [toastMsg, setToastMsg] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3800);
  };

  // Inicio de sesión mediante código único de pareja o código de administrador
  const handleCodeLogin = (e) => {
    e.preventDefault();
    const normalized = codeInput.trim().toUpperCase();

    if (normalized === TOURNAMENT_INFO.adminCode) {
      setIsAdminAuthenticated(true);
      setAuthenticatedTeamId(null);
      setLoginError('');
      setCodeInput('');
      setViewMode('ADMIN');
      notify('Acceso concedido: Modo Administrador (3 categorías + Finanzas).');
      return;
    }

    const matchedTeam = teams.find((t) => t.accessCode.toUpperCase() === normalized);

    if (!matchedTeam) {
      setLoginError('Código no válido. Introduce tu código personal de pareja o el código de administrador.');
      return;
    }

    setIsAdminAuthenticated(false);
    setAuthenticatedTeamId(matchedTeam.id);
    setSelectedTeamId(matchedTeam.id);
    setSelectedCategory(matchedTeam.category);
    setPlayerTab('RESUMEN');
    setLoginError('');
    setCodeInput('');
    setViewMode('PLAYER');
    notify(`Bienvenido/a, ${matchedTeam.teamName} (${matchedTeam.category})`);
  };

  const handleLogoutPlayer = () => {
    setAuthenticatedTeamId(null);
    setCodeInput('');
    setLoginError('');
    setViewMode('WELCOME');
  };

  // Generador automático de código único correlativo e irrepetible por inscripción
  const generateNextAccessCode = (category, group, currentTeams) => {
    const prefix =
      category === 'Avanzado'
        ? 'RV-AV'
        : category === 'Principiante'
        ? 'RV-PR'
        : group === 'B'
        ? 'RV-IB'
        : 'RV-IA';

    const maxNum = currentTeams
      .filter((t) => t.accessCode.startsWith(prefix))
      .reduce((acc, t) => {
        const match = t.accessCode.slice(prefix.length).match(/^(\d+)/);
        const num = match ? parseInt(match[1], 10) : 0;
        return Math.max(acc, num);
      }, 0);

    const nextSeq = String(maxNum + 1).padStart(2, '0');
    const uniqueTag = Math.random().toString(36).substring(2, 5).toUpperCase();
    let candidate = `${prefix}${nextSeq}-${uniqueTag}`;

    while (currentTeams.some((t) => t.accessCode.toUpperCase() === candidate)) {
      const retryTag = Math.random().toString(36).substring(2, 5).toUpperCase();
      candidate = `${prefix}${nextSeq}-${retryTag}`;
    }

    return candidate;
  };

  // Paso 1 Inscripción pública: Guardar datos y abrir enlace de pago Stripe
  const handleStartStripeCheckout = (e) => {
    e.preventDefault();
    if (isFull) return;
    const assignedGroup = publicReg.category === 'Intermedio' ? 'A' : 'Único';
    const generatedCode = generateNextAccessCode(publicReg.category, assignedGroup, teams);
    const draftTeam = {
      id: `team-${Date.now()}`,
      accessCode: generatedCode,
      teamName: publicReg.teamName.trim(),
      category: publicReg.category,
      group: assignedGroup,
      player1: publicReg.player1.trim(),
      player2: publicReg.player2.trim(),
      phone: publicReg.phone.trim() || 'Sin teléfono',
      paid: false,
      obs: publicReg.obs.trim(),
      baseStats: { pg: 0, pp: 0, pj: 0, sg: 0, sp: 0, jf: 0, jc: 0, penalty: 0 },
    };

    setPendingStripeTeam(draftTeam);
    window.open(TOURNAMENT_INFO.stripePaymentUrl, '_blank', 'noopener,noreferrer');
  };

  // Paso 2 Inscripción pública: Confirmar pago Stripe y entregar código en pantalla
  const handleConfirmStripePayment = () => {
    if (!pendingStripeTeam) return;
    const confirmedTeam = { ...pendingStripeTeam, paid: true };
    setTeams((prev) => [...prev, confirmedTeam]);
    setIssuedCodeTeam(confirmedTeam);
    setPendingStripeTeam(null);
    setPublicReg({
      category: 'Avanzado',
      teamName: '',
      player1: '',
      player2: '',
      phone: '',
      obs: '',
    });
    notify(`¡Pago confirmado! Código generado: ${confirmedTeam.accessCode}`);
  };

  const getTeam = (id) => teams.find((t) => t.id === id);
  const getDayLabel = (dateStr) => DAYS_OF_WEEK.find((d) => d.id === dateStr)?.label || dateStr;
  const getSlotRange = (startTime) => {
    const found = TIME_SLOTS.find((s) => s.start === startTime);
    return found ? `${found.start} - ${found.end}` : startTime;
  };

  // Métricas económicas reales
  const paidTeamsCount = teams.filter((t) => t.paid).length;
  const totalIncome = paidTeamsCount * TOURNAMENT_INFO.entryFee;
  const netBalance = totalIncome - TOURNAMENT_INFO.ballsCost;
  const isFull = teams.length >= TOURNAMENT_INFO.maxTeams;

  // Clasificaciones por categoría
  const standingsAvanzado = useMemo(
    () => computeStandings('Avanzado', null, teams, matches),
    [teams, matches]
  );
  const standingsInterA = useMemo(
    () => computeStandings('Intermedio', 'A', teams, matches),
    [teams, matches]
  );
  const standingsInterB = useMemo(
    () => computeStandings('Intermedio', 'B', teams, matches),
    [teams, matches]
  );
  const standingsPrincipiante = useMemo(
    () => computeStandings('Principiante', null, teams, matches),
    [teams, matches]
  );

  // Orden del día global para Center Court RV en la fecha seleccionada (unificado entre categorías)
  const dailySchedule = useMemo(() => {
    return matches
      .filter((m) => m.date === selectedDate)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [matches, selectedDate]);

  // --- RESERVA DE PISTA POR PAREJAS (CENTER COURT RV) ---
  const activePlayerTeamId = authenticatedTeamId || selectedTeamId;
  const currentTeam = getTeam(activePlayerTeamId) || teams[0];

  // Estadísticas en vivo de la pareja actual (base Excel + todas las actas publicadas)
  const currentTeamLiveStats = useMemo(() => {
    if (!currentTeam) return null;
    const allCategoryStandings = computeStandings(
      currentTeam.category,
      currentTeam.category === 'Intermedio' ? currentTeam.group : null,
      teams,
      matches
    );
    const foundRow = allCategoryStandings.find((r) => r.team.id === currentTeam.id);
    if (foundRow) return foundRow;

    const b = currentTeam.baseStats || { pg: 0, pp: 0, pj: 0, sg: 0, sp: 0, jf: 0, jc: 0, penalty: 0 };
    return {
      pj: b.pj,
      pg: b.pg,
      pp: b.pp,
      diffGames: b.jf - b.jc,
      ptsTotales: b.pg * 3 + (b.penalty || 0),
    };
  }, [currentTeam, teams, matches]);

  const eligibleOpponents = useMemo(() => {
    if (!currentTeam) return [];
    return teams.filter(
      (t) =>
        t.id !== currentTeam.id &&
        t.category === currentTeam.category &&
        (currentTeam.category !== 'Intermedio' || t.group === currentTeam.group)
    );
  }, [teams, currentTeam]);

  const openBookingDialog = (court, time) => {
    setBookingModal({ court, time });
    setSelectedOpponentId(eligibleOpponents[0]?.id || '');
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!bookingModal || !currentTeam || !selectedOpponentId) return;

    const alreadyTaken = matches.some(
      (m) =>
        m.date === selectedDate &&
        m.court === TOURNAMENT_INFO.courtName &&
        m.time === bookingModal.time
    );
    if (alreadyTaken) {
      notify(`${TOURNAMENT_INFO.courtName} ya fue reservada en esa franja.`);
      setBookingModal(null);
      return;
    }

    const oppTeam = getTeam(selectedOpponentId);
    const newMatch = {
      id: `m-book-${Date.now()}`,
      category: currentTeam.category,
      stage: 'GROUP',
      group: currentTeam.group,
      team1Id: currentTeam.id,
      team2Id: selectedOpponentId,
      court: TOURNAMENT_INFO.courtName,
      date: selectedDate,
      time: bookingModal.time,
      status: 'SCHEDULED',
      sets: [],
      liveScore: ['0', '0'],
      winnerId: null,
    };

    setMatches((prev) => [...prev, newMatch]);
    setLastBookingConfirmation({
      team1: currentTeam.teamName,
      team2: oppTeam?.teamName || 'Rival',
      category: currentTeam.category,
      dateLabel: getDayLabel(selectedDate),
      timeRange: getSlotRange(bookingModal.time),
      court: TOURNAMENT_INFO.courtName,
    });
    setBookingModal(null);
    notify(`Reserva confirmada en ${TOURNAMENT_INFO.courtName} (${getSlotRange(bookingModal.time)}).`);
  };

  const handleCancelBooking = (matchId) => {
    setMatches((prev) => prev.filter((m) => m.id !== matchId));
    notify(`Franja liberada en ${TOURNAMENT_INFO.courtName}.`);
  };

  // --- PUBLICAR RESULTADO DESDE LA APP DEL JUGADOR ---
  const handlePlayerPublishResult = (e) => {
    e.preventDefault();
    if (!currentTeam) return;

    const sets = [
      [Number(playerResultForm.s1a), Number(playerResultForm.s1b)],
      [Number(playerResultForm.s2a), Number(playerResultForm.s2b)],
    ];
    if (playerResultForm.hasSet3) {
      sets.push([Number(playerResultForm.s3a), Number(playerResultForm.s3b)]);
    }

    const t1Sets = sets.filter(([a, b]) => a > b).length;
    const t2Sets = sets.filter(([a, b]) => b > a).length;
    const nowLabel = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    if (playerResultForm.matchId !== 'NEW') {
      const targetMatch = matches.find((m) => m.id === playerResultForm.matchId);
      if (!targetMatch || !targetMatch.team1Id || !targetMatch.team2Id) return;

      const winnerId = t1Sets >= t2Sets ? targetMatch.team1Id : targetMatch.team2Id;
      const updated = matches.map((m) =>
        m.id === targetMatch.id
          ? {
              ...m,
              status: 'FINISHED',
              sets,
              winnerId,
              reportedBy: currentTeam.teamName,
              reportedAt: `Hoy · ${nowLabel}`,
            }
          : m
      );
      setMatches(advanceKnockout(updated, targetMatch.category));
    } else {
      const oppId = playerResultForm.opponentId || eligibleOpponents[0]?.id;
      if (!oppId) return;

      const winnerId = t1Sets >= t2Sets ? currentTeam.id : oppId;
      const newFinishedMatch = {
        id: `m-rep-${Date.now()}`,
        category: currentTeam.category,
        stage: 'GROUP',
        group: currentTeam.group,
        team1Id: currentTeam.id,
        team2Id: oppId,
        court: TOURNAMENT_INFO.courtName,
        date: playerResultForm.date,
        time: playerResultForm.time,
        status: 'FINISHED',
        sets,
        liveScore: ['0', '0'],
        winnerId,
        reportedBy: currentTeam.teamName,
        reportedAt: `Hoy · ${nowLabel}`,
      };
      setMatches((prev) => advanceKnockout([...prev, newFinishedMatch], currentTeam.category));
    }

    setPlayerResultForm((prev) => ({
      ...prev,
      matchId: 'NEW',
      s1a: 6,
      s1b: 4,
      s2a: 6,
      s2b: 3,
      hasSet3: false,
    }));
    setPlayerTab('CUADROS');
    notify(`Resultado publicado por ${currentTeam.teamName} y reflejado en ${currentTeam.category}.`);
  };

  // --- ACCIONES DE ADMINISTRACIÓN ---
  const openScoreModal = (match) => {
    setEditingMatch(match);
    setScoreForm({
      s1a: match.sets[0]?.[0] ?? 6,
      s1b: match.sets[0]?.[1] ?? 4,
      s2a: match.sets[1]?.[0] ?? 6,
      s2b: match.sets[1]?.[1] ?? 3,
      hasSet3: match.sets.length > 2,
      s3a: match.sets[2]?.[0] ?? 10,
      s3b: match.sets[2]?.[1] ?? 8,
    });
  };

  const handleSaveResult = (e) => {
    e.preventDefault();
    if (!editingMatch || !editingMatch.team1Id || !editingMatch.team2Id) return;

    const sets = [
      [Number(scoreForm.s1a), Number(scoreForm.s1b)],
      [Number(scoreForm.s2a), Number(scoreForm.s2b)],
    ];
    if (scoreForm.hasSet3) {
      sets.push([Number(scoreForm.s3a), Number(scoreForm.s3b)]);
    }

    const t1Sets = sets.filter(([a, b]) => a > b).length;
    const t2Sets = sets.filter(([a, b]) => b > a).length;
    const winnerId = t1Sets >= t2Sets ? editingMatch.team1Id : editingMatch.team2Id;

    const updated = matches.map((m) =>
      m.id === editingMatch.id
        ? {
            ...m,
            status: 'FINISHED',
            sets,
            winnerId,
            reportedBy: m.reportedBy || 'Administración RV',
            reportedAt: m.reportedAt || 'Acta oficial',
          }
        : m
    );

    const progressed = advanceKnockout(updated, editingMatch.category);
    setMatches(progressed);
    setEditingMatch(null);
    notify(`Resultado guardado y reflejado en el cuadro de ${editingMatch.category}.`);
  };

  const handleLivePoint = (teamIndex) => {
    const seq = ['0', '15', '30', '40', 'JUEGO'];
    setMatches((prev) =>
      prev.map((m) => {
        if (m.status !== 'LIVE') return m;
        const nextScore = [...m.liveScore];
        const currIdx = seq.indexOf(nextScore[teamIndex]);
        if (currIdx < 3) {
          nextScore[teamIndex] = seq[currIdx + 1];
          return { ...m, liveScore: nextScore };
        }
        const sets = m.sets.map((s) => [...s]);
        const activeSetIdx = sets.length - 1;
        sets[activeSetIdx][teamIndex] += 1;
        return { ...m, sets, liveScore: ['0', '0'] };
      })
    );
  };

  const togglePaidStatus = (teamId) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, paid: !t.paid } : t))
    );
  };

  const handleAddTeam = (e) => {
    e.preventDefault();
    if (isFull || !regForm.teamName.trim() || !regForm.player1.trim()) return;
    const assignedGroup = regForm.category === 'Intermedio' ? regForm.group : 'Único';
    const newCode = generateNextAccessCode(regForm.category, assignedGroup, teams);
    const newTeam = {
      id: `team-${Date.now()}`,
      accessCode: newCode,
      teamName: regForm.teamName.trim(),
      category: regForm.category,
      group: assignedGroup,
      player1: regForm.player1.trim(),
      player2: regForm.player2.trim() || 'Jugador 2',
      phone: regForm.phone.trim() || 'Sin teléfono',
      paid: true,
      obs: regForm.obs.trim(),
      baseStats: { pg: 0, pp: 0, pj: 0, sg: 0, sp: 0, jf: 0, jc: 0, penalty: 0 },
    };
    setTeams((prev) => [...prev, newTeam]);
    setRegForm({ teamName: '', category: 'Avanzado', group: 'A', player1: '', player2: '', phone: '', obs: '' });
    notify(`Pareja "${newTeam.teamName}" inscrita · Código: ${newCode}`);
  };

  const myMatches = matches.filter(
    (m) => m.team1Id === currentTeam?.id || m.team2Id === currentTeam?.id
  );
  const nextMatch = myMatches.find((m) => m.status !== 'FINISHED') || myMatches[0];
  const liveMatch = matches.find((m) => m.status === 'LIVE');

  const categoryTeams = teams.filter((t) => t.category === selectedCategory);
  const categoryMatches = matches.filter((m) => m.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#041526] text-white font-sans selection:bg-[#E4BA18] selection:text-[#041526]">
      {/* NOTIFICACIÓN FLOTANTE */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#E4BA18] text-[#041526] font-extrabold text-xs sm:text-sm px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-amber-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* CABECERA SUPERIOR CORPORATIVA RV EVENTS */}
      <header className="sticky top-0 z-40 bg-[#00426D]/95 backdrop-blur border-b border-[#00619E]/60 px-4 py-3 shadow-lg shadow-[#020B14]/40">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setViewMode(authenticatedTeamId ? 'PLAYER' : 'WELCOME')}
            className="flex items-center gap-3 text-left group"
          >
            <RvEventsLogo className="w-11 h-11 rounded-xl shadow-lg shadow-[#00619E]/40 border border-white/20 group-hover:scale-105 transition shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg tracking-tight text-white">
                  {TOURNAMENT_INFO.name}
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#E4BA18]/15 text-[#E4BA18] border border-[#E4BA18]/40">
                  {TOURNAMENT_INFO.courtName}
                </span>
              </div>
              <p className="text-xs text-sky-200/80">
                Organiza <strong className="text-[#E4BA18]">RV EVENTS</strong> · {teams.length} parejas inscritas
              </p>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Selector de Categoría (visible en Admin o TV) */}
            {viewMode !== 'PLAYER' && viewMode !== 'WELCOME' && (
              <div className="flex bg-[#041526]/80 p-1 rounded-xl border border-[#00619E]/50">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      selectedCategory === cat
                        ? 'bg-[#00619E] text-[#E4BA18] border border-[#E4BA18]/40'
                        : 'text-sky-200/75 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Selector de Vista */}
            <nav className="flex bg-[#041526]/80 p-1 rounded-xl border border-[#00619E]/50">
              <button
                onClick={() => setViewMode(authenticatedTeamId ? 'PLAYER' : 'WELCOME')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                  viewMode === 'PLAYER' || viewMode === 'WELCOME'
                    ? 'bg-[#E4BA18] text-[#041526] shadow-sm'
                    : 'text-sky-200/75 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>{authenticatedTeamId ? 'Mi Pareja' : 'Acceso'}</span>
              </button>
              <button
                onClick={() => {
                  if (isAdminAuthenticated) {
                    setViewMode('ADMIN');
                  } else {
                    setWelcomeTab('LOGIN');
                    setViewMode('WELCOME');
                    notify('Introduce el código de administrador para acceder.');
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                  viewMode === 'ADMIN'
                    ? 'bg-[#E4BA18] text-[#041526] shadow-sm'
                    : 'text-sky-200/75 hover:text-white'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Club</span>
              </button>
              <button
                onClick={() => setViewMode('TV')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                  viewMode === 'TV'
                    ? 'bg-[#E4BA18] text-[#041526] shadow-sm'
                    : 'text-sky-200/75 hover:text-white'
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span>Modo TV</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* 0. PANTALLA DE BIENVENIDA (IDENTIDAD VISUAL RV EVENTS)              */}
      {/* =================================================================== */}
      {viewMode === 'WELCOME' && (
        <main className="min-h-[calc(100vh-72px)] flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#00619E]/35 via-[#041526] to-[#041526]">
          <div className="max-w-md w-full space-y-5">
            {/* Identidad del Torneo con Logo Oficial RV EVENTS */}
            <div className="text-center space-y-3">
              <RvEventsLogo className="w-24 h-24 mx-auto rounded-3xl shadow-2xl shadow-[#00619E]/50 border-2 border-white/25" />
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#07213A] border border-[#00619E]/60 text-[11px] font-extrabold text-[#E4BA18]">
                <MapPin className="w-3.5 h-3.5" />
                <span>{TOURNAMENT_INFO.courtName} · Temporada 26/27</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {TOURNAMENT_INFO.name}
              </h2>
              <p className="text-xs sm:text-sm text-sky-200/80 max-w-sm mx-auto">
                Accede con el código personal de tu pareja o inscribe a tu equipo ahora mismo.
              </p>
            </div>

            {/* Selector Bienvenida: Ya tengo código vs Nueva Inscripción + Stripe */}
            <div className="grid grid-cols-2 gap-1.5 bg-[#07213A] p-1.5 rounded-2xl border border-[#00619E]/50">
              <button
                type="button"
                onClick={() => {
                  setWelcomeTab('LOGIN');
                  setIssuedCodeTeam(null);
                  setPendingStripeTeam(null);
                }}
                className={`py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
                  welcomeTab === 'LOGIN'
                    ? 'bg-[#E4BA18] text-[#041526] shadow'
                    : 'text-sky-200/75 hover:text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Ya tengo código</span>
              </button>
              <button
                type="button"
                onClick={() => setWelcomeTab('REGISTER')}
                className={`py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
                  welcomeTab === 'REGISTER'
                    ? 'bg-[#E4BA18] text-[#041526] shadow'
                    : 'text-sky-200/75 hover:text-white'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Inscribirme</span>
              </button>
            </div>

            {/* OPCIÓN A: ACCESO CON CÓDIGO DE PAREJA O ADMINISTRADOR */}
            {welcomeTab === 'LOGIN' && (
              <form
                onSubmit={handleCodeLogin}
                className="bg-[#07213A]/95 border border-[#00619E]/50 rounded-3xl p-6 shadow-2xl space-y-4"
              >
                <div className="space-y-2">
                  <label className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-sky-100">
                    <span className="flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4 text-[#E4BA18]" />
                      Código de Acceso
                    </span>
                    <span className="text-[11px] font-mono text-sky-300/60">Pareja / Admin</span>
                  </label>
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(e.target.value.toUpperCase());
                      if (loginError) setLoginError('');
                    }}
                    placeholder="Introduce tu código"
                    autoFocus
                    className="w-full bg-[#041526] border-2 border-[#00619E]/60 focus:border-[#E4BA18] rounded-2xl px-4 py-3.5 text-center font-mono text-xl font-black tracking-widest text-white uppercase placeholder:text-sky-200/30 focus:outline-none transition"
                  />
                  {loginError && (
                    <p className="text-xs font-bold text-rose-400 flex items-center gap-1.5 pt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{loginError}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#E4BA18] hover:bg-[#f2ca2e] text-[#041526] font-black py-3.5 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#E4BA18]/20 transition"
                >
                  <span>Entrar con mi Código</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>

                <p className="text-center text-[11px] text-sky-200/60 pt-1">
                  ¿Aún no tienes código? Inscribe a tu pareja arriba para recibirlo tras el pago.
                </p>
              </form>
            )}

            {/* OPCIÓN B: FORMULARIO DE INSCRIPCIÓN + PAGO STRIPE + ENTREGA DE CÓDIGO */}
            {welcomeTab === 'REGISTER' && (
              <div className="bg-[#07213A]/95 border border-[#00619E]/50 rounded-3xl p-6 shadow-2xl space-y-4">
                {issuedCodeTeam ? (
                  <div className="text-center space-y-4 py-2">
                    <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">
                        Inscripción y Pago Completados
                      </span>
                      <h3 className="text-xl font-black text-white mt-1">
                        {issuedCodeTeam.teamName}
                      </h3>
                      <p className="text-xs text-sky-200/80">
                        Categoría {issuedCodeTeam.category} · {issuedCodeTeam.player1} & {issuedCodeTeam.player2}
                      </p>
                    </div>

                    <div className="bg-[#041526] border-2 border-[#E4BA18]/70 rounded-2xl p-4 space-y-1">
                      <p className="text-[11px] font-bold uppercase text-sky-200/70">
                        Guarda tu código personal de acceso
                      </p>
                      <p className="font-mono text-2xl font-black tracking-widest text-[#E4BA18]">
                        {issuedCodeTeam.accessCode}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAuthenticatedTeamId(issuedCodeTeam.id);
                        setSelectedTeamId(issuedCodeTeam.id);
                        setSelectedCategory(issuedCodeTeam.category);
                        setPlayerTab('RESUMEN');
                        setIssuedCodeTeam(null);
                        setViewMode('PLAYER');
                      }}
                      className="w-full bg-[#E4BA18] hover:bg-[#f2ca2e] text-[#041526] font-black py-3.5 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 transition"
                    >
                      <span>Entrar ahora a mi Panel</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                ) : pendingStripeTeam ? (
                  <div className="space-y-4 text-center py-2">
                    <div className="bg-[#E4BA18]/10 border border-[#E4BA18]/40 rounded-2xl p-4 space-y-2">
                      <p className="text-xs font-extrabold uppercase text-[#E4BA18]">
                        Pasarela de Pago Stripe Abierta
                      </p>
                      <p className="text-xs text-sky-100">
                        Completa el pago de <strong>7€</strong> para <strong>{pendingStripeTeam.teamName}</strong> en la pestaña de Stripe. Si no se abrió automáticamente, pulsa el enlace de abajo:
                      </p>
                      <a
                        href={TOURNAMENT_INFO.stripePaymentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E4BA18] underline pt-1"
                      >
                        <span>Abrir enlace de pago Stripe</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmStripePayment}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#041526] font-black py-3.5 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ya he realizado el pago · Ver mi Código</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPendingStripeTeam(null)}
                      className="text-xs text-sky-200/70 hover:text-white underline"
                    >
                      Volver y editar datos de inscripción
                    </button>
                  </div>
                ) : isFull ? (
                  <div className="bg-[#E4BA18]/10 border border-[#E4BA18]/40 rounded-2xl p-4 text-center text-xs font-bold text-[#E4BA18]">
                    Cupo completo ({TOURNAMENT_INFO.maxTeams}/{TOURNAMENT_INFO.maxTeams} parejas). Las inscripciones se han cerrado automáticamente.
                  </div>
                ) : (
                  <form onSubmit={handleStartStripeCheckout} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-sky-100 mb-1">
                        Categoría en la que jugaréis *
                      </label>
                      <select
                        value={publicReg.category}
                        onChange={(e) => setPublicReg({ ...publicReg, category: e.target.value })}
                        className="w-full bg-[#041526] border border-[#00619E]/60 focus:border-[#E4BA18] rounded-xl px-3 py-2.5 text-xs font-bold text-white"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-sky-100 mb-1">
                        Nombre de la pareja *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Los Galácticos RV"
                        value={publicReg.teamName}
                        onChange={(e) => setPublicReg({ ...publicReg, teamName: e.target.value })}
                        className="w-full bg-[#041526] border border-[#00619E]/60 focus:border-[#E4BA18] rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-sky-100 mb-1">
                          Nombre y apellidos Jugador 1 *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Jugador 1"
                          value={publicReg.player1}
                          onChange={(e) => setPublicReg({ ...publicReg, player1: e.target.value })}
                          className="w-full bg-[#041526] border border-[#00619E]/60 focus:border-[#E4BA18] rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-sky-100 mb-1">
                          Nombre y apellidos Jugador 2 *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Jugador 2"
                          value={publicReg.player2}
                          onChange={(e) => setPublicReg({ ...publicReg, player2: e.target.value })}
                          className="w-full bg-[#041526] border border-[#00619E]/60 focus:border-[#E4BA18] rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-sky-100 mb-1">
                        Número de teléfono (con uno es suficiente) *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="Ej: 600 123 456"
                        value={publicReg.phone}
                        onChange={(e) => setPublicReg({ ...publicReg, phone: e.target.value })}
                        className="w-full bg-[#041526] border border-[#00619E]/60 focus:border-[#E4BA18] rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-sky-100 mb-1">
                        Observaciones (disponibilidad horaria, etc.)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Opcional..."
                        value={publicReg.obs}
                        onChange={(e) => setPublicReg({ ...publicReg, obs: e.target.value })}
                        className="w-full bg-[#041526] border border-[#00619E]/60 focus:border-[#E4BA18] rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#E4BA18] hover:bg-[#f2ca2e] text-[#041526] font-black py-3.5 px-4 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#E4BA18]/20 transition"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Pagar Inscripción en Stripe (7€)</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Acceso Directo a Modo TV del Club */}
            <div>
              <button
                onClick={() => setViewMode('TV')}
                className="w-full bg-[#07213A]/90 hover:bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-3.5 flex items-center justify-center gap-2 text-xs font-bold text-sky-100 hover:text-white transition"
              >
                <Tv className="w-4 h-4 text-[#E4BA18]" />
                <span>Abrir Pantalla Modo TV en Vivo</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================== */}
      {/* 1. VISTA APP JUGADOR (MÓVIL / PWA PERSONALIZADA POR CÓDIGO)         */}
      {/* =================================================================== */}
      {viewMode === 'PLAYER' && (
        <main className="max-w-lg mx-auto p-4 pb-24 space-y-4">
          {/* Tarjeta privada de la pareja autenticada */}
          {currentTeam && (
            <div className="bg-gradient-to-br from-[#00619E] to-[#07213A] border border-[#0082D1]/50 rounded-2xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-extrabold px-2.5 py-0.5 rounded-md bg-[#041526]/70 text-[#E4BA18] border border-[#E4BA18]/40">
                    {currentTeam.accessCode}
                  </span>
                  {currentTeam.paid ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                      <CheckCircle2 className="w-3 h-3" /> PAGADO
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#E4BA18]/20 text-[#E4BA18] border border-[#E4BA18]/40">
                      <AlertCircle className="w-3 h-3" /> PAGO PENDIENTE
                    </span>
                  )}
                </div>

                <button
                  onClick={handleLogoutPlayer}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-100 hover:text-[#E4BA18] bg-[#041526]/60 hover:bg-[#041526] px-2.5 py-1 rounded-lg border border-white/15 transition"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Cambiar código</span>
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-white">{currentTeam.teamName}</h2>
                  <span className="text-xs font-extrabold text-[#E4BA18]">
                    {currentTeam.category}
                    {currentTeam.category === 'Intermedio' ? ` · Grupo ${currentTeam.group}` : ''}
                  </span>
                </div>
                <p className="text-xs text-sky-100 mt-0.5">
                  {currentTeam.player1} & {currentTeam.player2}
                </p>
                <p className="text-[11px] text-sky-200/80 mt-1">
                  Tel: {currentTeam.phone}
                  {currentTeam.obs ? ` · Nota: "${currentTeam.obs}"` : ''}
                </p>
              </div>
            </div>
          )}

          {/* Pestañas App Jugador */}
          <div className="grid grid-cols-6 gap-1 bg-[#07213A] p-1 rounded-xl border border-[#00619E]/50">
            {[
              { id: 'RESUMEN', label: 'Resumen' },
              { id: 'ORDEN_DIA', label: 'Reservar' },
              { id: 'RESULTADO', label: '+ Acta' },
              { id: 'PROGRAMACION', label: 'Agenda' },
              { id: 'CUADROS', label: 'Tablas' },
              { id: 'JUGADORES', label: 'Parejas' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPlayerTab(tab.id)}
                className={`py-2 text-[10px] sm:text-[11px] font-extrabold rounded-lg transition ${
                  playerTab === tab.id
                    ? 'bg-[#E4BA18] text-[#041526] shadow'
                    : 'text-sky-200/75 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: RESUMEN ("Su hora y su pista en Center Court RV") */}
          {playerTab === 'RESUMEN' && (
            <div className="space-y-4">
              {nextMatch ? (
                <div className="bg-[#07213A] border-2 border-[#E4BA18]/70 rounded-2xl p-4 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E4BA18]">
                      Próximo Partido · {nextMatch.category}
                    </span>
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        nextMatch.status === 'LIVE'
                          ? 'bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse'
                          : 'bg-[#00619E]/50 text-white border border-[#0082D1]/40'
                      }`}
                    >
                      {nextMatch.status === 'LIVE' ? 'EN JUEGO AHORA' : 'POR JUGAR'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-[#041526] p-3 rounded-xl border border-[#00619E]/40">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <Clock className="w-4 h-4 text-[#E4BA18] shrink-0" />
                      <span>{getDayLabel(nextMatch.date)} · {getSlotRange(nextMatch.time)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-white justify-end">
                      <MapPin className="w-4 h-4 text-[#E4BA18] shrink-0" />
                      <span>{TOURNAMENT_INFO.courtName}</span>
                    </div>
                  </div>

                  <div className="text-center py-2 space-y-1">
                    <p className="text-[11px] text-sky-200/75 uppercase font-semibold">
                      {nextMatch.stage === 'GROUP' ? 'Fase Regular' : nextMatch.stage}
                    </p>
                    <div className="text-base font-black text-white">
                      {getTeam(nextMatch.team1Id)?.teamName || 'Por definir'}
                      <span className="mx-2 text-xs font-extrabold text-[#E4BA18]">VS</span>
                      {getTeam(nextMatch.team2Id)?.teamName || 'Por definir'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-5 text-center space-y-3">
                  <p className="text-sm font-bold text-white">
                    No tenéis ningún partido reservado todavía
                  </p>
                  <button
                    onClick={() => setPlayerTab('ORDEN_DIA')}
                    className="inline-flex items-center gap-2 bg-[#E4BA18] text-[#041526] font-extrabold text-xs px-4 py-2.5 rounded-xl"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    <span>Reservar en {TOURNAMENT_INFO.courtName}</span>
                  </button>
                </div>
              )}

              {/* Balance acumulado real del Excel + Actas publicadas */}
              {currentTeam && currentTeamLiveStats && (
                <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-200/80 mb-3">
                    Vuestro Balance Acumulado ({currentTeam.category})
                  </h3>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="bg-[#041526] p-2.5 rounded-xl border border-[#00619E]/40">
                      <p className="text-lg font-black text-white">{currentTeamLiveStats.pj}</p>
                      <p className="text-[10px] text-sky-200/70">Jugados</p>
                    </div>
                    <div className="bg-[#041526] p-2.5 rounded-xl border border-[#00619E]/40">
                      <p className="text-lg font-black text-emerald-400">{currentTeamLiveStats.pg}</p>
                      <p className="text-[10px] text-sky-200/70">Ganados</p>
                    </div>
                    <div className="bg-[#041526] p-2.5 rounded-xl border border-[#00619E]/40">
                      <p className="text-lg font-black text-white">
                        {currentTeamLiveStats.diffGames > 0
                          ? `+${currentTeamLiveStats.diffGames}`
                          : currentTeamLiveStats.diffGames}
                      </p>
                      <p className="text-[10px] text-sky-200/70">Dif. Juegos</p>
                    </div>
                    <div className="bg-[#041526] p-2.5 rounded-xl border border-[#00619E]/40">
                      <p className="text-lg font-black text-[#E4BA18]">
                        {currentTeamLiveStats.ptsTotales}
                      </p>
                      <p className="text-[10px] text-sky-200/70">Pts Totales</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: RESERVA EN CENTER COURT RV (08:00 a 00:00 · 1h 30m) + ORDEN DEL DÍA */}
          {playerTab === 'ORDEN_DIA' && (
            <div className="space-y-4">
              {/* Confirmación lista para WhatsApp si acaban de reservar */}
              {lastBookingConfirmation && (
                <div className="bg-[#00619E]/25 border border-[#E4BA18]/50 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#E4BA18] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Reserva en {TOURNAMENT_INFO.courtName}
                    </span>
                    <button
                      onClick={() => setLastBookingConfirmation(null)}
                      className="text-[11px] text-sky-200/70 hover:text-white"
                    >
                      Cerrar
                    </button>
                  </div>
                  <p className="text-xs text-white">
                    <strong>{lastBookingConfirmation.team1}</strong> vs{' '}
                    <strong>{lastBookingConfirmation.team2}</strong> ·{' '}
                    {lastBookingConfirmation.dateLabel} ({lastBookingConfirmation.timeRange})
                  </p>
                  <button
                    onClick={() => {
                      const text = `🎾 *III Torneo de Pádel RV (RV EVENTS)*\n📅 ${lastBookingConfirmation.dateLabel} · ⏰ ${lastBookingConfirmation.timeRange}\n📍 ${lastBookingConfirmation.court}\n🏆 ${lastBookingConfirmation.category}: *${lastBookingConfirmation.team1}* vs *${lastBookingConfirmation.team2}*`;
                      navigator.clipboard?.writeText(text);
                      notify('Mensaje copiado para pegar en WhatsApp.');
                    }}
                    className="w-full py-2 rounded-xl bg-[#E4BA18] text-[#041526] font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-[#f2ca2e] transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Copiar aviso para grupo de WhatsApp</span>
                  </button>
                </div>
              )}

              {/* Selector de Día */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {DAYS_OF_WEEK.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDate(d.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold shrink-0 border transition ${
                      selectedDate === d.id
                        ? 'bg-[#E4BA18] text-[#041526] border-[#E4BA18]'
                        : 'bg-[#07213A] text-sky-100 border-[#00619E]/50 hover:border-[#E4BA18]/50'
                    }`}
                  >
                    {d.short}
                  </button>
                ))}
              </div>

              {/* Parrilla de Franjas (08:00 - 00:00 · bloques de 1h 30m) */}
              <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      {TOURNAMENT_INFO.courtName} · {getDayLabel(selectedDate)}
                    </h3>
                    <p className="text-[11px] text-sky-200/75">
                      Turnos de 1h 30m (08:00 a 00:00) · Sin solapamientos entre categorías
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {TIME_SLOTS.map((slot) => {
                    const booked = matches.find(
                      (m) =>
                        m.date === selectedDate &&
                        m.court === TOURNAMENT_INFO.courtName &&
                        m.time === slot.start
                    );
                    return (
                      <div
                        key={slot.start}
                        className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                          booked
                            ? 'bg-[#041526] border-[#00619E]/40'
                            : 'bg-[#00619E]/15 border-[#0082D1]/40'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-extrabold text-sky-200 block">
                            {slot.start} - {slot.end}
                          </span>
                          {booked ? (
                            <div className="mt-0.5">
                              <span className="text-[10px] font-extrabold text-[#E4BA18] uppercase block">
                                {booked.category} · {booked.status === 'FINISHED' ? 'FINALIZADO' : booked.status === 'LIVE' ? 'EN VIVO' : 'RESERVADO'}
                              </span>
                              <span className="text-xs font-bold text-white truncate block">
                                {getTeam(booked.team1Id)?.teamName || 'TBD'} vs{' '}
                                {getTeam(booked.team2Id)?.teamName || 'TBD'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs font-bold text-emerald-300">
                              Pista libre disponible
                            </span>
                          )}
                        </div>

                        {booked ? (
                          booked.status === 'FINISHED' ? (
                            <span className="text-[11px] font-mono font-extrabold px-2.5 py-1 rounded-lg bg-[#00619E]/30 text-[#E4BA18] border border-[#E4BA18]/40 shrink-0">
                              {booked.sets.map((s) => `${s[0]}-${s[1]}`).join(' ')}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-[#07213A] text-sky-300/70 shrink-0">
                              OCUPADA
                            </span>
                          )
                        ) : (
                          <button
                            onClick={() => openBookingDialog(TOURNAMENT_INFO.courtName, slot.start)}
                            className="px-3 py-2 rounded-xl bg-[#E4BA18] hover:bg-[#f2ca2e] text-[#041526] font-extrabold text-xs transition shrink-0"
                          >
                            + Reservar
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AÑADIR RESULTADO POR LA PAREJA */}
          {playerTab === 'RESULTADO' && currentTeam && (
            <form
              onSubmit={handlePlayerPublishResult}
              className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-4 space-y-4 shadow-lg"
            >
              <div className="border-b border-[#00619E]/40 pb-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#E4BA18]">
                  Categoría {currentTeam.category}
                  {currentTeam.category === 'Intermedio' ? ` · Grupo ${currentTeam.group}` : ''}
                </span>
                <h3 className="text-base font-extrabold text-white mt-0.5">
                  Añadir Resultado del Partido
                </h3>
                <p className="text-[11px] text-sky-200/75">
                  Al guardar, el marcador actualizará automáticamente la tabla general de tu categoría.
                </p>
              </div>

              {/* Seleccionar partido reservado pendiente o registrar uno recién jugado */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-sky-100">
                  ¿Qué partido habéis jugado?
                </label>
                <select
                  value={playerResultForm.matchId}
                  onChange={(e) => setPlayerResultForm({ ...playerResultForm, matchId: e.target.value })}
                  className="w-full bg-[#041526] border border-[#00619E]/60 rounded-xl px-3 py-2.5 text-xs font-bold text-white"
                >
                  <option value="NEW">+ Nuevo partido recién jugado</option>
                  {myMatches
                    .filter((m) => m.status !== 'FINISHED' && m.team1Id && m.team2Id)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        Programado: {getTeam(m.team1Id)?.teamName} vs {getTeam(m.team2Id)?.teamName} ({getDayLabel(m.date)} · {m.time})
                      </option>
                    ))}
                </select>
              </div>

              {playerResultForm.matchId === 'NEW' && (
                <div className="space-y-3 bg-[#041526]/80 p-3 rounded-xl border border-[#00619E]/40">
                  <div>
                    <label className="block text-[11px] font-bold text-sky-200/80 mb-1">
                      Pareja Rival ({currentTeam.category})
                    </label>
                    <select
                      value={playerResultForm.opponentId || eligibleOpponents[0]?.id || ''}
                      onChange={(e) => setPlayerResultForm({ ...playerResultForm, opponentId: e.target.value })}
                      className="w-full bg-[#07213A] border border-[#00619E]/60 rounded-lg px-2.5 py-2 text-xs font-bold text-white"
                      required
                    >
                      {eligibleOpponents.map((opp) => (
                        <option key={opp.id} value={opp.id}>
                          {opp.teamName} ({opp.player1.split(' ')[0]} & {opp.player2.split(' ')[0]})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-sky-200/75 mb-1">Día</label>
                      <select
                        value={playerResultForm.date}
                        onChange={(e) => setPlayerResultForm({ ...playerResultForm, date: e.target.value })}
                        className="w-full bg-[#07213A] border border-[#00619E]/60 rounded-lg px-2 py-1.5 text-xs text-white"
                      >
                        {DAYS_OF_WEEK.map((d) => (
                          <option key={d.id} value={d.id}>{d.short}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-sky-200/75 mb-1">Turno</label>
                      <select
                        value={playerResultForm.time}
                        onChange={(e) => setPlayerResultForm({ ...playerResultForm, time: e.target.value })}
                        className="w-full bg-[#07213A] border border-[#00619E]/60 rounded-lg px-2 py-1.5 text-xs text-white"
                      >
                        {TIME_SLOTS.map((s) => (
                          <option key={s.start} value={s.start}>{s.start} - {s.end}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Marcador por Sets */}
              {(() => {
                const selectedScheduled =
                  playerResultForm.matchId !== 'NEW'
                    ? matches.find((m) => m.id === playerResultForm.matchId)
                    : null;
                const teamALabel = selectedScheduled
                  ? getTeam(selectedScheduled.team1Id)?.teamName
                  : currentTeam.teamName;
                const teamBLabel = selectedScheduled
                  ? getTeam(selectedScheduled.team2Id)?.teamName
                  : getTeam(playerResultForm.opponentId || eligibleOpponents[0]?.id)?.teamName || 'Rival';

                return (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-12 text-[10px] font-extrabold uppercase text-sky-200/75 px-1">
                      <span className="col-span-6">Pareja</span>
                      <span className="col-span-2 text-center">Set 1</span>
                      <span className="col-span-2 text-center">Set 2</span>
                      <span className="col-span-2 text-center">{playerResultForm.hasSet3 ? 'STB' : ''}</span>
                    </div>

                    <div className="grid grid-cols-12 items-center gap-1.5 bg-[#041526] p-2.5 rounded-xl border border-[#00619E]/40">
                      <span className="col-span-6 text-xs font-extrabold text-[#E4BA18] truncate">
                        {teamALabel}
                      </span>
                      <input
                        type="number" min={0} max={7}
                        value={playerResultForm.s1a}
                        onChange={(e) => setPlayerResultForm({ ...playerResultForm, s1a: e.target.value })}
                        className="col-span-2 bg-[#07213A] border border-[#00619E]/60 rounded-lg py-1.5 text-center font-mono text-xs font-bold"
                        required
                      />
                      <input
                        type="number" min={0} max={7}
                        value={playerResultForm.s2a}
                        onChange={(e) => setPlayerResultForm({ ...playerResultForm, s2a: e.target.value })}
                        className="col-span-2 bg-[#07213A] border border-[#00619E]/60 rounded-lg py-1.5 text-center font-mono text-xs font-bold"
                        required
                      />
                      {playerResultForm.hasSet3 && (
                        <input
                          type="number" min={0} max={25}
                          value={playerResultForm.s3a}
                          onChange={(e) => setPlayerResultForm({ ...playerResultForm, s3a: e.target.value })}
                          className="col-span-2 bg-[#07213A] border border-[#E4BA18]/60 rounded-lg py-1.5 text-center font-mono text-xs font-bold text-[#E4BA18]"
                          required
                        />
                      )}
                    </div>

                    <div className="grid grid-cols-12 items-center gap-1.5 bg-[#041526] p-2.5 rounded-xl border border-[#00619E]/40">
                      <span className="col-span-6 text-xs font-extrabold text-white truncate">
                        {teamBLabel}
                      </span>
                      <input
                        type="number" min={0} max={7}
                        value={playerResultForm.s1b}
                        onChange={(e) => setPlayerResultForm({ ...playerResultForm, s1b: e.target.value })}
                        className="col-span-2 bg-[#07213A] border border-[#00619E]/60 rounded-lg py-1.5 text-center font-mono text-xs font-bold"
                        required
                      />
                      <input
                        type="number" min={0} max={7}
                        value={playerResultForm.s2b}
                        onChange={(e) => setPlayerResultForm({ ...playerResultForm, s2b: e.target.value })}
                        className="col-span-2 bg-[#07213A] border border-[#00619E]/60 rounded-lg py-1.5 text-center font-mono text-xs font-bold"
                        required
                      />
                      {playerResultForm.hasSet3 && (
                        <input
                          type="number" min={0} max={25}
                          value={playerResultForm.s3b}
                          onChange={(e) => setPlayerResultForm({ ...playerResultForm, s3b: e.target.value })}
                          className="col-span-2 bg-[#07213A] border border-[#E4BA18]/60 rounded-lg py-1.5 text-center font-mono text-xs font-bold text-[#E4BA18]"
                          required
                        />
                      )}
                    </div>

                    <label className="flex items-center gap-2 text-xs text-sky-100 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={playerResultForm.hasSet3}
                        onChange={(e) => setPlayerResultForm({ ...playerResultForm, hasSet3: e.target.checked })}
                        className="rounded border-[#00619E] bg-[#041526] text-[#E4BA18]"
                      />
                      <span>Incluir 3er Set / Super Tie-Break</span>
                    </label>
                  </div>
                );
              })()}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#E4BA18] hover:bg-[#f2ca2e] text-[#041526] font-black text-xs sm:text-sm transition shadow-lg shadow-[#E4BA18]/20"
              >
                Publicar Resultado en Clasificación
              </button>
            </form>
          )}

          {/* TAB 4: AGENDA / HORARIOS DE LA CATEGORÍA EN CENTER COURT RV */}
          {playerTab === 'PROGRAMACION' && (
            <div className="space-y-3">
              {categoryMatches.map((m) => (
                <div
                  key={m.id}
                  className="bg-[#07213A] border border-[#00619E]/50 rounded-xl p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-extrabold text-[#E4BA18]">
                      {getDayLabel(m.date)} · {getSlotRange(m.time)} · {TOURNAMENT_INFO.courtName}
                    </span>
                    <span className="text-sky-200/75 font-semibold">
                      {m.stage === 'GROUP' ? 'Fase Regular' : m.stage}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                    <span className="truncate">
                      {getTeam(m.team1Id)?.teamName || 'Por definir'}{' '}
                      <span className="text-sky-300/60 font-normal">vs</span>{' '}
                      {getTeam(m.team2Id)?.teamName || 'Por definir'}
                    </span>
                    {m.status === 'FINISHED' ? (
                      <span className="font-mono text-xs text-[#E4BA18] bg-[#041526] px-2 py-0.5 rounded border border-[#00619E]/50">
                        {m.sets.map((s) => `${s[0]}-${s[1]}`).join(' ')}
                      </span>
                    ) : m.status === 'LIVE' ? (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-red-500/20 text-red-300">
                        EN VIVO
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00619E]/40 text-sky-100">
                        POR JUGAR
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: CLASIFICACIÓN DE LA CATEGORÍA */}
          {playerTab === 'CUADROS' && (
            <div className="space-y-4">
              {selectedCategory === 'Intermedio' ? (
                <>
                  <StandingsCard title="Intermedio · Grupo A" rows={standingsInterA} />
                  <StandingsCard title="Intermedio · Grupo B" rows={standingsInterB} />
                </>
              ) : selectedCategory === 'Avanzado' ? (
                <StandingsCard title="Clasificación · Categoría Avanzado" rows={standingsAvanzado} />
              ) : (
                <StandingsCard title="Clasificación · Categoría Principiante" rows={standingsPrincipiante} />
              )}
            </div>
          )}

          {/* TAB 6: PAREJAS INSCRITAS EN LA CATEGORÍA */}
          {playerTab === 'JUGADORES' && (
            <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl divide-y divide-[#00619E]/30">
              {categoryTeams.map((t, idx) => (
                <div key={t.id} className="p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-sky-300/60">#{idx + 1}</span>
                      <span className="text-sm font-bold text-white">{t.teamName}</span>
                      {t.category === 'Intermedio' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00619E]/50 text-[#E4BA18] font-bold">
                          Grp {t.group}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-sky-200/75 mt-0.5">
                      {t.player1} & {t.player2}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                      t.paid
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-[#E4BA18]/20 text-[#E4BA18] border border-[#E4BA18]/40'
                    }`}
                  >
                    {t.paid ? 'PAGADO' : 'PENDIENTE'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* =================================================================== */}
      {/* 2. VISTA ADMIN CLUB (PROTEGIDA CON CÓDIGO DE ADMINISTRADOR)         */}
      {/* =================================================================== */}
      {viewMode === 'ADMIN' && !isAdminAuthenticated && (
        <main className="max-w-md mx-auto p-6 mt-10">
          <form
            onSubmit={handleCodeLogin}
            className="bg-[#07213A] border border-[#00619E]/60 rounded-3xl p-6 shadow-2xl space-y-4 text-center"
          >
            <RvEventsLogo className="w-16 h-16 mx-auto rounded-2xl shadow-lg border border-white/20" />
            <div>
              <h2 className="text-lg font-extrabold text-white">Acceso Restringido · Admin Club</h2>
              <p className="text-xs text-sky-200/80 mt-1">
                Introduce el código maestro de administración para gestionar las 3 categorías, resultados y caja del torneo.
              </p>
            </div>
            <input
              type="password"
              value={codeInput}
              onChange={(e) => {
                setCodeInput(e.target.value.toUpperCase());
                if (loginError) setLoginError('');
              }}
              placeholder="Código Administrador"
              autoFocus
              className="w-full bg-[#041526] border-2 border-[#00619E]/60 focus:border-[#E4BA18] rounded-2xl px-4 py-3 text-center font-mono text-lg font-black tracking-widest text-white uppercase focus:outline-none"
            />
            {loginError && (
              <p className="text-xs font-bold text-rose-400">{loginError}</p>
            )}
            <button
              type="submit"
              className="w-full bg-[#E4BA18] hover:bg-[#f2ca2e] text-[#041526] font-black py-3 rounded-2xl text-xs sm:text-sm transition"
            >
              Desbloquear Panel Administrador
            </button>
          </form>
        </main>
      )}

      {viewMode === 'ADMIN' && isAdminAuthenticated && (
        <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
          {/* Resumen Económico Real del Excel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#07213A] border border-[#00619E]/50 p-4 rounded-2xl">
              <div className="flex items-center justify-between text-xs text-sky-200/80">
                <span>Parejas Inscritas</span>
                <Users className="w-4 h-4 text-[#E4BA18]" />
              </div>
              <p className="text-2xl font-black text-white mt-1">
                {teams.length}{' '}
                <span className="text-sm font-normal text-sky-300/60">/ {TOURNAMENT_INFO.maxTeams}</span>
              </p>
              <p className="text-[11px] text-emerald-300 font-semibold mt-1">
                {paidTeamsCount} pagadas · {teams.length - paidTeamsCount} pendiente
              </p>
            </div>

            <div className="bg-[#07213A] border border-[#00619E]/50 p-4 rounded-2xl">
              <div className="flex items-center justify-between text-xs text-sky-200/80">
                <span>Ingresos Inscripciones (7€)</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-black text-emerald-400 mt-1">{totalIncome}€</p>
              <p className="text-[11px] text-sky-200/70 mt-1">
                Cuentas: J.A (84€) · Sofía (42€) · Antonio (78€)
              </p>
            </div>

            <div className="bg-[#07213A] border border-[#00619E]/50 p-4 rounded-2xl">
              <div className="flex items-center justify-between text-xs text-sky-200/80">
                <span>Gasto Bolas ({TOURNAMENT_INFO.ballsCount} botes)</span>
                <Package className="w-4 h-4 text-[#E4BA18]" />
              </div>
              <p className="text-2xl font-black text-[#E4BA18] mt-1">-{TOURNAMENT_INFO.ballsCost}€</p>
              <p className="text-[11px] text-sky-200/70 mt-1">
                24 botes (90€) + 10 botes (35€) · 102 bolas
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#00619E] to-[#07213A] border border-[#E4BA18]/50 p-4 rounded-2xl">
              <div className="flex items-center justify-between text-xs text-sky-100">
                <span>Dinero Total Actual</span>
                <Trophy className="w-4 h-4 text-[#E4BA18]" />
              </div>
              <p className="text-2xl font-black text-[#E4BA18] mt-1">{netBalance}€</p>
              <p className="text-[11px] text-sky-100/80 mt-1">
                Sofía (36€) + Antonio (43€) disponibles
              </p>
            </div>
          </div>

          {/* Control en Vivo Center Court RV */}
          {liveMatch && (
            <div className="bg-gradient-to-r from-[#00619E]/60 to-[#07213A] border border-[#E4BA18]/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-extrabold">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" /> EN VIVO
                </span>
                <div>
                  <p className="text-xs text-sky-100 font-semibold">
                    {TOURNAMENT_INFO.courtName} · {liveMatch.category} ({getSlotRange(liveMatch.time)})
                  </p>
                  <p className="text-sm font-extrabold text-white">
                    {getTeam(liveMatch.team1Id)?.teamName} ({liveMatch.liveScore[0]}) vs{' '}
                    {getTeam(liveMatch.team2Id)?.teamName} ({liveMatch.liveScore[1]}) · Sets:{' '}
                    {liveMatch.sets.map((s) => `${s[0]}-${s[1]}`).join(' / ')}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleLivePoint(0)}
                  className="px-3 py-2 rounded-xl bg-[#041526] hover:bg-[#E4BA18] hover:text-[#041526] border border-[#00619E]/60 text-xs font-bold transition"
                >
                  + Punto {getTeam(liveMatch.team1Id)?.teamName}
                </button>
                <button
                  onClick={() => handleLivePoint(1)}
                  className="px-3 py-2 rounded-xl bg-[#041526] hover:bg-[#E4BA18] hover:text-[#041526] border border-[#00619E]/60 text-xs font-bold transition"
                >
                  + Punto {getTeam(liveMatch.team2Id)?.teamName}
                </button>
                <button
                  onClick={() => openScoreModal(liveMatch)}
                  className="px-3 py-2 rounded-xl bg-[#E4BA18] text-[#041526] text-xs font-extrabold"
                >
                  Cerrar Acta
                </button>
              </div>
            </div>
          )}

          {/* Grid Principal Admin: Orden del Día Center Court RV + Partidos + Pagos */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Columna Izquierda: Orden del Día, Buscador de Resultados Publicados y Partidos */}
            <section className="lg:col-span-8 space-y-6">
              {/* Buscador de Resultados Publicados por las Parejas (Todas las Categorías) */}
              <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#E4BA18]" />
                      <span>Resultados Publicados por Parejas</span>
                    </h2>
                    <p className="text-xs text-sky-200/75">
                      Audita y busca cualquier resultado subido en Avanzado, Intermedio o Principiante
                    </p>
                  </div>
                  <input
                    type="text"
                    value={adminResultsSearch}
                    onChange={(e) => setAdminResultsSearch(e.target.value)}
                    placeholder="Buscar pareja, categoría o marcador..."
                    className="w-full sm:w-64 bg-[#041526] border border-[#00619E]/60 focus:border-[#E4BA18] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>

                {(() => {
                  const query = adminResultsSearch.trim().toLowerCase();
                  const publishedMatches = matches.filter((m) => {
                    if (m.status !== 'FINISHED') return false;
                    if (!query) return true;
                    const t1 = getTeam(m.team1Id)?.teamName?.toLowerCase() || '';
                    const t2 = getTeam(m.team2Id)?.teamName?.toLowerCase() || '';
                    const cat = m.category.toLowerCase();
                    const rep = (m.reportedBy || '').toLowerCase();
                    const scoreStr = m.sets.map((s) => `${s[0]}-${s[1]}`).join(' ');
                    return (
                      t1.includes(query) ||
                      t2.includes(query) ||
                      cat.includes(query) ||
                      rep.includes(query) ||
                      scoreStr.includes(query)
                    );
                  });

                  return publishedMatches.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                      {publishedMatches.map((m) => (
                        <div
                          key={m.id}
                          className="bg-[#041526] border border-[#00619E]/40 rounded-xl p-3 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[10px]">
                              <span className="font-extrabold text-[#E4BA18] uppercase">
                                {m.category}
                              </span>
                              <span className="text-sky-300/60">
                                {getDayLabel(m.date)} · {m.time}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-white truncate mt-1">
                              {getTeam(m.team1Id)?.teamName} vs {getTeam(m.team2Id)?.teamName}
                            </p>
                            <p className="text-[10px] text-sky-200/75 mt-0.5">
                              Publicado por: <strong className="text-white">{m.reportedBy || 'Administración RV'}</strong>
                              {m.reportedAt ? ` (${m.reportedAt})` : ''}
                            </p>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <span className="block font-mono text-xs font-extrabold text-[#E4BA18] bg-[#07213A] px-2 py-0.5 rounded border border-[#00619E]/50">
                              {m.sets.map((s) => `${s[0]}-${s[1]}`).join(' ')}
                            </span>
                            <button
                              onClick={() => openScoreModal(m)}
                              className="text-[10px] font-bold text-sky-200/75 hover:text-[#E4BA18] underline"
                            >
                              Corregir
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-[#041526]/70 border border-[#00619E]/40 rounded-xl p-4 text-center text-xs text-sky-200/70">
                      {query
                        ? `No se encontraron resultados para "${adminResultsSearch}".`
                        : 'Aún no hay actas nuevas publicadas por las parejas en esta sesión.'}
                    </div>
                  );
                })()}
              </div>

              {/* Orden del Día por Fecha en Center Court RV */}
              <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                      <CalendarPlus className="w-5 h-5 text-[#E4BA18]" />
                      <span>Orden del Día · {TOURNAMENT_INFO.courtName}</span>
                    </h2>
                    <p className="text-xs text-sky-200/75">
                      Reservas realizadas por las parejas (08:00 a 00:00 · 1h 30m)
                    </p>
                  </div>
                  <div className="flex gap-1 bg-[#041526] p-1 rounded-xl border border-[#00619E]/50 overflow-x-auto">
                    {DAYS_OF_WEEK.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => setSelectedDate(d.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${
                          selectedDate === d.id
                            ? 'bg-[#E4BA18] text-[#041526]'
                            : 'text-sky-200/75 hover:text-white'
                        }`}
                      >
                        {d.short}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const booked = matches.find(
                      (m) =>
                        m.date === selectedDate &&
                        m.court === TOURNAMENT_INFO.courtName &&
                        m.time === slot.start
                    );
                    return (
                      <div
                        key={slot.start}
                        className={`rounded-xl p-3 border text-xs flex items-center justify-between gap-2 ${
                          booked
                            ? 'bg-[#041526] border-[#00619E]/40'
                            : 'bg-[#041526]/40 border-dashed border-[#00619E]/35 text-sky-300/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="font-mono font-bold text-sky-200/75 block">
                            {slot.start} - {slot.end}
                          </span>
                          {booked ? (
                            <>
                              <span className="text-[10px] font-extrabold text-[#E4BA18] uppercase block">
                                {booked.category} · {booked.status === 'FINISHED' ? 'FINALIZADO' : 'PROGRAMADO'}
                              </span>
                              <span className="font-bold text-white truncate block">
                                {getTeam(booked.team1Id)?.teamName || 'TBD'} vs{' '}
                                {getTeam(booked.team2Id)?.teamName || 'TBD'}
                              </span>
                            </>
                          ) : (
                            <span className="text-[11px] text-emerald-300/80">Libre</span>
                          )}
                        </div>
                        {booked && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            {booked.status === 'FINISHED' && (
                              <span className="font-mono text-[11px] font-extrabold text-[#E4BA18] mr-1">
                                {booked.sets.map((s) => `${s[0]}-${s[1]}`).join(' ')}
                              </span>
                            )}
                            {booked.team1Id && booked.team2Id && (
                              <button
                                onClick={() => openScoreModal(booked)}
                                className="px-2 py-1 rounded bg-[#00619E]/50 hover:bg-[#E4BA18] hover:text-[#041526] font-extrabold text-[10px] transition"
                              >
                                Acta
                              </button>
                            )}
                            <button
                              onClick={() => handleCancelBooking(booked.id)}
                              title="Liberar pista"
                              className="p-1.5 rounded bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Partidos por Categoría */}
              <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#E4BA18]" />
                      <span>Partidos y Actas · {selectedCategory}</span>
                    </h2>
                    <p className="text-xs text-sky-200/75">
                      Todos los partidos se disputan en {TOURNAMENT_INFO.courtName}
                    </p>
                  </div>
                  <div className="flex gap-1 bg-[#041526] p-1 rounded-xl border border-[#00619E]/50">
                    <button
                      onClick={() => setAdminTab('PARTIDOS')}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                        adminTab === 'PARTIDOS' ? 'bg-[#E4BA18] text-[#041526]' : 'text-sky-200/75'
                      }`}
                    >
                      Partidos
                    </button>
                    <button
                      onClick={() => setAdminTab('TABLAS')}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                        adminTab === 'TABLAS' ? 'bg-[#E4BA18] text-[#041526]' : 'text-sky-200/75'
                      }`}
                    >
                      Clasificación
                    </button>
                  </div>
                </div>

                {adminTab === 'PARTIDOS' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {categoryMatches.map((m) => (
                      <div
                        key={m.id}
                        className="bg-[#041526] border border-[#00619E]/40 rounded-xl p-3.5 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex justify-between text-[11px] text-sky-200/75 mb-2">
                            <span className="font-extrabold text-[#E4BA18]">
                              {m.stage === 'GROUP' ? 'Fase Regular' : m.stage}
                            </span>
                            <span>{getDayLabel(m.date)} · {getSlotRange(m.time)}</span>
                          </div>
                          <div className="space-y-1 text-xs sm:text-sm font-bold">
                            <div className="flex justify-between">
                              <span className={m.winnerId === m.team1Id ? 'text-[#E4BA18]' : 'text-white'}>
                                {getTeam(m.team1Id)?.teamName || 'Por definir'}
                              </span>
                              <span className="font-mono text-xs text-sky-200">
                                {m.sets.map((s) => s[0]).join(' ')}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className={m.winnerId === m.team2Id ? 'text-[#E4BA18]' : 'text-white'}>
                                {getTeam(m.team2Id)?.teamName || 'Por definir'}
                              </span>
                              <span className="font-mono text-xs text-sky-200">
                                {m.sets.map((s) => s[1]).join(' ')}
                              </span>
                            </div>
                          </div>
                        </div>

                        {m.team1Id && m.team2Id && (
                          <button
                            onClick={() => openScoreModal(m)}
                            className="w-full py-1.5 rounded-lg text-xs font-extrabold bg-[#00619E]/50 hover:bg-[#E4BA18] hover:text-[#041526] transition"
                          >
                            {m.status === 'FINISHED' ? 'Editar Marcador' : 'Cargar Resultado'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedCategory === 'Intermedio' ? (
                      <>
                        <StandingsCard title="Intermedio · Grupo A" rows={standingsInterA} />
                        <StandingsCard title="Intermedio · Grupo B" rows={standingsInterB} />
                      </>
                    ) : selectedCategory === 'Avanzado' ? (
                      <StandingsCard title="Categoría Avanzado" rows={standingsAvanzado} />
                    ) : (
                      <StandingsCard title="Categoría Principiante" rows={standingsPrincipiante} />
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Columna Derecha: Nueva Inscripción + Control de Pagos */}
            <aside className="lg:col-span-4 space-y-5">
              <form
                onSubmit={handleAddTeam}
                className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <PlusCircle className="w-4 h-4 text-[#E4BA18]" />
                    <span>Nueva Pareja (7€)</span>
                  </h3>
                  <span className="text-[11px] font-bold text-sky-200/75">
                    Cupo: {teams.length}/{TOURNAMENT_INFO.maxTeams}
                  </span>
                </div>

                <input
                  type="text"
                  placeholder="Nombre de la pareja (ej. Los Galácticos)"
                  value={regForm.teamName}
                  onChange={(e) => setRegForm({ ...regForm, teamName: e.target.value })}
                  className="w-full bg-[#041526] border border-[#00619E]/60 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={regForm.category}
                    onChange={(e) => setRegForm({ ...regForm, category: e.target.value })}
                    className="bg-[#041526] border border-[#00619E]/60 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {regForm.category === 'Intermedio' && (
                    <select
                      value={regForm.group}
                      onChange={(e) => setRegForm({ ...regForm, group: e.target.value })}
                      className="bg-[#041526] border border-[#00619E]/60 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="A">Grupo A</option>
                      <option value="B">Grupo B</option>
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Jugador 1"
                    value={regForm.player1}
                    onChange={(e) => setRegForm({ ...regForm, player1: e.target.value })}
                    className="bg-[#041526] border border-[#00619E]/60 rounded-xl px-3 py-2 text-xs text-white"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Jugador 2"
                    value={regForm.player2}
                    onChange={(e) => setRegForm({ ...regForm, player2: e.target.value })}
                    className="bg-[#041526] border border-[#00619E]/60 rounded-xl px-3 py-2 text-xs text-white"
                    required
                  />
                </div>

                <input
                  type="text"
                  placeholder="Teléfono contacto"
                  value={regForm.phone}
                  onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                  className="w-full bg-[#041526] border border-[#00619E]/60 rounded-xl px-3 py-2 text-xs text-white"
                />

                <button
                  type="submit"
                  disabled={isFull}
                  className="w-full py-2.5 rounded-xl bg-[#E4BA18] hover:bg-[#f2ca2e] disabled:opacity-40 text-[#041526] font-extrabold text-xs transition"
                >
                  {isFull ? 'Cupo Completo (Cerrado)' : 'Inscribir Pareja y Registrar 7€'}
                </button>
              </form>

              {/* Listado de Control de Pagos y Códigos de Acceso */}
              <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl p-4 space-y-2.5 max-h-[420px] overflow-y-auto">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-200/80">
                  Control de Pagos y Códigos · {selectedCategory}
                </h3>
                {categoryTeams.map((t) => (
                  <div
                    key={t.id}
                    className="bg-[#041526] border border-[#00619E]/40 rounded-xl p-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(t.accessCode);
                            notify(`Código ${t.accessCode} (${t.teamName}) copiado.`);
                          }}
                          title="Copiar código personal"
                          className="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#00619E]/50 hover:bg-[#E4BA18] hover:text-[#041526] text-[#E4BA18] transition shrink-0"
                        >
                          {t.accessCode}
                        </button>
                        <p className="text-xs font-bold text-white truncate">{t.teamName}</p>
                      </div>
                      <p className="text-[11px] text-sky-200/75 truncate mt-0.5">
                        {t.player1} / {t.player2}
                      </p>
                      {t.obs && (
                        <p className="text-[10px] text-[#E4BA18]/90 flex items-center gap-1 mt-0.5 truncate">
                          <MessageSquare className="w-3 h-3 shrink-0" /> {t.obs}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => togglePaidStatus(t.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold shrink-0 transition ${
                        t.paid
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'bg-[#E4BA18]/20 text-[#E4BA18] border border-[#E4BA18]/40'
                      }`}
                    >
                      {t.paid ? 'PAGADO (7€)' : 'MARCAR PAGO'}
                    </button>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </main>
      )}

      {/* =================================================================== */}
      {/* 3. MODO TELEVISOR EN VIVO (CENTER COURT RV · BRANDING RV EVENTS)    */}
      {/* =================================================================== */}
      {viewMode === 'TV' && (
        <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
          <section className="bg-gradient-to-r from-[#00619E] via-[#00426D] to-[#07213A] border border-[#0082D1]/50 rounded-3xl p-5 sm:p-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <RvEventsLogo className="w-11 h-11 rounded-xl border border-white/25 shadow-md shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/25 text-red-200 border border-red-400/50 text-[11px] font-black tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" /> EN VIVO
                    </span>
                    <span className="text-base sm:text-xl font-black text-white">
                      {TOURNAMENT_INFO.courtName} · {liveMatch?.category || selectedCategory}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#E4BA18] uppercase tracking-wider mt-0.5">
                    {TOURNAMENT_INFO.name} · RV EVENTS
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7">
                {liveMatch ? (
                  <div className="bg-[#041526]/90 border border-[#0082D1]/40 rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between text-lg sm:text-2xl font-black">
                      <span className="truncate pr-2 text-white">{getTeam(liveMatch.team1Id)?.teamName}</span>
                      <div className="flex items-center gap-2.5 font-mono shrink-0">
                        {liveMatch.sets.map((s, i) => (
                          <span key={i} className="w-10 text-center bg-[#07213A] py-1 rounded-lg border border-[#00619E]/60">
                            {s[0]}
                          </span>
                        ))}
                        <span className="w-14 text-center bg-[#E4BA18] text-[#041526] py-1 rounded-lg font-black">
                          {liveMatch.liveScore[0]}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-lg sm:text-2xl font-black">
                      <span className="truncate pr-2 text-white">{getTeam(liveMatch.team2Id)?.teamName}</span>
                      <div className="flex items-center gap-2.5 font-mono shrink-0">
                        {liveMatch.sets.map((s, i) => (
                          <span key={i} className="w-10 text-center bg-[#07213A] py-1 rounded-lg border border-[#00619E]/60">
                            {s[1]}
                          </span>
                        ))}
                        <span className="w-14 text-center bg-[#E4BA18] text-[#041526] py-1 rounded-lg font-black">
                          {liveMatch.liveScore[1]}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sky-100 text-sm">No hay partido en directo en este momento.</p>
                )}
              </div>

              {/* Orden del Día en Vivo en TV */}
              <div className="lg:col-span-5 bg-[#041526]/80 border border-[#0082D1]/40 rounded-2xl p-4 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#E4BA18]">
                  Orden del Día · {TOURNAMENT_INFO.courtName} ({getDayLabel(selectedDate)})
                </p>
                {dailySchedule.length > 0 ? (
                  dailySchedule.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between text-xs bg-[#07213A] px-3 py-2 rounded-xl border border-[#00619E]/40"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="text-[10px] font-bold text-sky-200/75 uppercase block">
                          {m.category}
                        </span>
                        <span className="font-bold text-white truncate block">
                          {getTeam(m.team1Id)?.teamName} vs {getTeam(m.team2Id)?.teamName}
                        </span>
                      </div>
                      <span className="font-mono font-extrabold text-[#E4BA18] shrink-0">
                        {m.status === 'FINISHED'
                          ? m.sets.map((s) => `${s[0]}-${s[1]}`).join(' ')
                          : getSlotRange(m.time)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-sky-200/60">Sin turnos programados hoy.</p>
                )}
              </div>
            </div>
          </section>

          {selectedCategory === 'Intermedio' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StandingsCard title="Intermedio · Grupo A" rows={standingsInterA} />
              <StandingsCard title="Intermedio · Grupo B" rows={standingsInterB} />
            </div>
          ) : selectedCategory === 'Avanzado' ? (
            <StandingsCard title="Clasificación Oficial · Categoría Avanzado" rows={standingsAvanzado} />
          ) : (
            <StandingsCard title="Clasificación Oficial · Categoría Principiante" rows={standingsPrincipiante} />
          )}
        </main>
      )}

      {/* =================================================================== */}
      {/* MODAL DE RESERVA DE PISTA (CENTER COURT RV)                         */}
      {/* =================================================================== */}
      {bookingModal && currentTeam && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleConfirmBooking}
            className="bg-[#07213A] border border-[#00619E]/60 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#00619E]/40 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase text-[#E4BA18]">
                  Reservar Partido · {currentTeam.category}
                </span>
                <h3 className="text-lg font-extrabold text-white">
                  {TOURNAMENT_INFO.courtName} · {getSlotRange(bookingModal.time)}
                </h3>
              </div>
              <span className="text-xs font-bold bg-[#041526] px-2.5 py-1 rounded-lg text-sky-200 border border-[#00619E]/40">
                {getDayLabel(selectedDate)}
              </span>
            </div>

            <div className="space-y-3">
              <div className="bg-[#041526] border border-[#00619E]/40 rounded-xl p-3">
                <p className="text-[10px] uppercase font-bold text-sky-200/75">Pareja que reserva</p>
                <p className="text-sm font-extrabold text-[#E4BA18]">{currentTeam.teamName}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-sky-100 mb-1.5">
                  Selecciona pareja rival ({currentTeam.category}
                  {currentTeam.category === 'Intermedio' ? ` · Grupo ${currentTeam.group}` : ''}):
                </label>
                <select
                  value={selectedOpponentId}
                  onChange={(e) => setSelectedOpponentId(e.target.value)}
                  className="w-full bg-[#041526] border border-[#00619E]/60 rounded-xl px-3 py-2.5 text-xs font-bold text-white"
                  required
                >
                  {eligibleOpponents.map((opp) => (
                    <option key={opp.id} value={opp.id}>
                      {opp.teamName} ({opp.player1.split(' ')[0]} & {opp.player2.split(' ')[0]})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBookingModal(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#041526] hover:bg-slate-900 border border-[#00619E]/40 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#E4BA18] hover:bg-[#f2ca2e] text-[#041526] text-xs font-extrabold"
              >
                Confirmar Reserva
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL DE CARGA DE ACTA / RESULTADO (ADMIN)                          */}
      {/* =================================================================== */}
      {editingMatch && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSaveResult}
            className="bg-[#07213A] border border-[#00619E]/60 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl"
          >
            <div>
              <span className="text-[11px] font-bold uppercase text-[#E4BA18]">
                {editingMatch.category} · {TOURNAMENT_INFO.courtName} ({getSlotRange(editingMatch.time)})
              </span>
              <h3 className="font-extrabold text-lg text-white">Registrar Acta de Partido</h3>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold truncate w-40">
                  {getTeam(editingMatch.team1Id)?.teamName}
                </span>
                <input
                  type="number" min={0} max={7}
                  value={scoreForm.s1a}
                  onChange={(e) => setScoreForm({ ...scoreForm, s1a: e.target.value })}
                  className="w-14 bg-[#041526] border border-[#00619E]/60 rounded-lg p-2 text-center font-mono font-bold"
                />
                <input
                  type="number" min={0} max={7}
                  value={scoreForm.s2a}
                  onChange={(e) => setScoreForm({ ...scoreForm, s2a: e.target.value })}
                  className="w-14 bg-[#041526] border border-[#00619E]/60 rounded-lg p-2 text-center font-mono font-bold"
                />
                {scoreForm.hasSet3 && (
                  <input
                    type="number" min={0} max={25}
                    value={scoreForm.s3a}
                    onChange={(e) => setScoreForm({ ...scoreForm, s3a: e.target.value })}
                    className="w-14 bg-[#041526] border border-[#E4BA18]/60 rounded-lg p-2 text-center font-mono font-bold text-[#E4BA18]"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-bold truncate w-40">
                  {getTeam(editingMatch.team2Id)?.teamName}
                </span>
                <input
                  type="number" min={0} max={7}
                  value={scoreForm.s1b}
                  onChange={(e) => setScoreForm({ ...scoreForm, s1b: e.target.value })}
                  className="w-14 bg-[#041526] border border-[#00619E]/60 rounded-lg p-2 text-center font-mono font-bold"
                />
                <input
                  type="number" min={0} max={7}
                  value={scoreForm.s2b}
                  onChange={(e) => setScoreForm({ ...scoreForm, s2b: e.target.value })}
                  className="w-14 bg-[#041526] border border-[#00619E]/60 rounded-lg p-2 text-center font-mono font-bold"
                />
                {scoreForm.hasSet3 && (
                  <input
                    type="number" min={0} max={25}
                    value={scoreForm.s3b}
                    onChange={(e) => setScoreForm({ ...scoreForm, s3b: e.target.value })}
                    className="w-14 bg-[#041526] border border-[#E4BA18]/60 rounded-lg p-2 text-center font-mono font-bold text-[#E4BA18]"
                  />
                )}
              </div>

              <label className="flex items-center gap-2 text-xs text-sky-100 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={scoreForm.hasSet3}
                  onChange={(e) => setScoreForm({ ...scoreForm, hasSet3: e.target.checked })}
                  className="rounded border-[#00619E] bg-[#041526] text-[#E4BA18]"
                />
                <span>Incluir 3er Set / Super Tie-Break</span>
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMatch(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#041526] hover:bg-slate-900 border border-[#00619E]/40 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#E4BA18] hover:bg-[#f2ca2e] text-[#041526] text-xs font-extrabold"
              >
                Guardar Acta
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. LOGOTIPO OFICIAL RV EVENTS Y TABLA DE CLASIFICACIÓN
// ============================================================================

function RvEventsLogo({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="RV EVENTS Logo"
    >
      <rect width="200" height="200" fill="#00619E" />
      <g transform="skewX(-12) translate(22, 0)">
        <text
          x="96"
          y="92"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Impact, 'Arial Black', sans-serif"
          fontWeight="900"
          fontSize="66"
          letterSpacing="-1"
        >
          RV
        </text>
        <text
          x="96"
          y="150"
          textAnchor="middle"
          fill="#E4BA18"
          fontFamily="Impact, 'Arial Condensed', 'Arial Narrow', sans-serif"
          fontWeight="900"
          fontSize="54"
          textLength="112"
          lengthAdjust="spacingAndGlyphs"
        >
          EVENTS
        </text>
      </g>
    </svg>
  );
}

function StandingsCard({ title, rows }) {
  return (
    <div className="bg-[#07213A] border border-[#00619E]/50 rounded-2xl overflow-hidden shadow-lg">
      <div className="bg-[#00426D] px-4 py-3 flex items-center justify-between border-b border-[#00619E]/50">
        <span className="font-extrabold text-xs sm:text-sm text-[#E4BA18] tracking-wide uppercase">
          {title}
        </span>
        <span className="text-[11px] text-sky-100 flex items-center gap-1 font-semibold">
          <Award className="w-3.5 h-3.5 text-[#E4BA18]" /> Top 4 pasan a Fase Final
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="text-sky-200/80 border-b border-[#00619E]/40 bg-[#041526]/70">
            <tr>
              <th className="text-left py-2.5 px-3">Pos · Pareja</th>
              <th className="py-2.5 px-1.5 text-center">PJ</th>
              <th className="py-2.5 px-1.5 text-center">PG</th>
              <th className="py-2.5 px-1.5 text-center">PP</th>
              <th className="py-2.5 px-1.5 text-center">Sets</th>
              <th className="py-2.5 px-1.5 text-center">Dif.J</th>
              <th className="py-2.5 px-1.5 text-center">Pen.</th>
              <th className="py-2.5 px-3 text-right">PTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#00619E]/30">
            {rows.map((r, idx) => (
              <tr
                key={r.team.id}
                className={idx < 4 ? 'bg-[#00619E]/20 hover:bg-[#00619E]/30' : 'hover:bg-[#00619E]/10'}
              >
                <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                  <span
                    className={`inline-block w-5 text-center mr-1.5 rounded text-[11px] font-extrabold ${
                      idx < 4 ? 'bg-[#E4BA18] text-[#041526]' : 'text-sky-300/70'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {r.team.teamName}
                </td>
                <td className="text-center text-sky-100">{r.pj}</td>
                <td className="text-center text-emerald-300 font-bold">{r.pg}</td>
                <td className="text-center text-sky-300/70">{r.pp}</td>
                <td className="text-center text-sky-100 font-mono">
                  {r.sg}-{r.sp}
                </td>
                <td className="text-center text-sky-100 font-mono">
                  {r.diffGames > 0 ? `+${r.diffGames}` : r.diffGames}
                </td>
                <td className="text-center text-rose-400 font-mono">
                  {r.penalty !== 0 ? r.penalty : '0'}
                </td>
                <td className="text-right px-3 font-black text-[#E4BA18] text-sm">
                  {r.ptsTotales}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
