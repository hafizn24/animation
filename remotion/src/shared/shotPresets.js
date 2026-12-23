// Named camera presets — one library for every episode.
//
// Before this file each episode hand-wrote 13-14 camera objects and the same
// 15 setups were reused byte-for-byte across eight episodes. Episodes now
// reference `'stadium.goalLow'` (a name) or pass an explicit
// `{ position, target, fov }` object when the beat needs a one-off framing.
// A scene spec may use a preset name anywhere a camera is accepted:
//
//   camera: 'office.overDesk'
//   openingCamera: 'stadium.techAreaWide'
//   goalShot: 'stadium.goalHigh'          // first goal angle (preset or shot index)
//   goalSecondCamera: 'stadium.celebrationSide'
//   goalCloseCamera: { position: [...], target: [...], fov: 36 }
//   lineCameras: { e20_04: 'dressing.coachThreeQuarter' }
//
// Positions are metres in the set's own space (1 unit = 1 m). Keep every name
// listed here so a typo fails loudly instead of silently using shot 0.

export const SHOT_PRESETS = {
  // ---------------------------------------------------------------- stadium
  'stadium.techAreaWide': { position: [-1.2, 2, 16.8], target: [3.8, 1.15, 24.4], fov: 50, trackBall: 0 },
  'stadium.ownerThreeQuarter': { position: [0.4, 1.7, 19.6], target: [4.2, 1.3, 24.35], fov: 48, trackBall: 0 },
  'stadium.ownerClose': { position: [1, 1.72, 20], target: [3.4, 1.28, 24.2], fov: 40, trackBall: 0 },
  'stadium.coachClose': { position: [1.9, 1.72, 20.2], target: [5, 1.28, 24.3], fov: 40, trackBall: 0 },
  // Tunnel mouth: camera on the pitch side, dark changing-room entrance behind
  // the queue. The tunnel is real geometry in scenes/local-small-stadium.js.
  'stadium.tunnelMouthWide': { position: [4.2, 2.3, 18.6], target: [0.2, 1.3, 24.9], fov: 46, trackBall: 0 },
  'stadium.tunnelMouth': { position: [2.6, 1.62, 19.4], target: [-0.1, 1.25, 24.9], fov: 40, trackBall: 0 },
  // Goal angles — the base looks that rotate by goal.
  'stadium.goalLow': { position: [22, 1.5, 7], target: [30.5, 1, -0.6], fov: 54 },
  'stadium.goalHigh': { position: [18, 7.4, 9.5], target: [31, 0.8, 1.2], fov: 50 },
  'stadium.goalReverse': { position: [38, 2.7, -6.2], target: [29, 1.1, -1.2], fov: 48 },
  // Low across the box from the far touchline: shooter left, net right.
  'stadium.goalSidelineLow': { position: [24, 1, 12.5], target: [31, 1.15, 0.2], fov: 50 },
  // From outside the net: the ball flies at the camera and hits the mesh.
  'stadium.goalBehindNet': { position: [37.8, 1.9, 3.6], target: [29.5, 1.1, -1.8], fov: 52 },
  // Zul at the goal mouth (30.6, 0.4, facing the goal): tight from inside the
  // goalmouth on his reaction after Aiman's shot hits the woodwork.
  'stadium.zulClose': { position: [32.8, 1.7, 4.2], target: [30.6, 1.28, 0.4], fov: 36, trackBall: 0 },
  // Season 2 goal beats (Ep5/Ep6): one fresh first angle per goal, a second
  // celebration/cluster angle, and a tight third look from in front of goal.
  // Home goal at +x = 34; keeper at 33.2 faces -x, so his right is +z.
  'stadium.goalPuncakHighFar': { position: [29.4, 3.6, 7.2], target: [33.2, 0.7, -2.0], fov: 46 },
  'stadium.goalAimanStandHigh': { position: [25.5, 7.2, 13.2], target: [31.2, 1.05, 0.75], fov: 56 },
  'stadium.goalRizalOverShoulder': { position: [22.8, 1.45, 2.6], target: [30.0, 1.1, -0.5], fov: 48 },
  'stadium.goalMenaraSideLow': { position: [28.2, 1.15, -11.6], target: [31.4, 1.05, -0.3], fov: 54 },
  'stadium.goalPuncakLowCorner': { position: [33.2, 1.1, 6.6], target: [28.8, 1.16, 1.4], fov: 42 },
  'stadium.goalAimanCelebrate': { position: [36.4, 2.55, 5.0], target: [27.5, 1.15, -0.3], fov: 45 },
  'stadium.goalRizalWinnerBack': { position: [32.8, 2.4, 6.6], target: [26.8, 1.15, 1.2], fov: 44 },
  // Post-goal reaction across the goalmouth: net right, keeper centre, scorer
  // left. Never points away from the goal (the old floor preset put the
  // settled ball huge in the foreground with no goal in frame).
  'stadium.goalMenaraReaction': { position: [30.4, 1.35, 7.6], target: [33.0, 1.0, -1.0], fov: 44 },
  'stadium.puncakScorerClose': { position: [27.4, 1.9, -4.0], target: [28.6, 1.36, 1.2], fov: 42 },
  'stadium.aimanClose': { position: [26.9, 1.8, -6.75], target: [28.1, 1.1, -1.55], fov: 42 },
  'stadium.rizalWinnerClose': { position: [25.2, 1.9, -4.8], target: [26.4, 1.36, 0.4], fov: 42 },
  // Scorer reaction from the goal side: he faces the settled ball, so this
  // reads his front/three-quarter instead of his back.
  'stadium.menaraClose': { position: [31.6, 1.9, 3.4], target: [29.1, 1.3, -1.0], fov: 40 },
  // Zul walking alone toward the tunnel: over his shoulder, tunnel in frame.
  'stadium.tunnelWalk': { position: [8.6, 1.8, 20.6], target: [0.6, 1.2, 24.9], fov: 50 },
  // Broadcast match-play and goal cameras (Season 2 redesign). Framed like a
  // televised match: the main gantry high in the +z stand, a high goal camera,
  // a low pitch-side reverse, a touchline low and a corner high. Every preset
  // clears the main-stand roof, front poles and the 7 m ball-stop net.
  // `tvWide` is the wide main-stand view (attacking third + far stand).
  'stadium.tvWide': { position: [17.0, 5.3, 31.5], target: [27.0, 1.0, -0.5], fov: 52 },
  // Mirror of tvWide for the far (-x) end: keeper distribution / counterattack start.
  'stadium.tvKeeperWide': { position: [-8.0, 4.0, 26.0], target: [-24.0, 1.0, 0.0], fov: 58 },
  // West-midfield wide for keeper-to-box journeys (ball in the x -20..0 zone).
  'stadium.tvWestWide': { position: [-24.0, 5.0, 28.0], target: [-10.0, 1.0, 0.0], fov: 55 },
  // Bird's-eye establishing over the far stand across the pitch to the bench (Ep5 opening).
  'stadium.birdWide': { position: [0.0, 24.0, -38.0], target: [2.0, 0.0, 10.0], fov: 52 },
  // Zul shouting instructions from the goalmouth (Ep5 S2 beat).
  'stadium.zulShout': { position: [29.8, 1.6, -2.8], target: [33.15, 1.25, 0.3], fov: 42, trackBall: 0 },
  // -x goal end (mirror of the main attacking end): the opponent attacks Zul's
  // goal. Keep every preset clear of the net box and ball-stop fence there too.
  'stadium.negGoalSideLow': { position: [-24, 1, 12.5], target: [-31, 1.15, 0.2], fov: 50 },
  'stadium.negTvBehindGoalHigh': { position: [-47.5, 10.2, 0.8], target: [-29.5, 0.9, 0], fov: 40 },
  'stadium.negScorerClose': { position: [-30.0, 2.4, -6.0], target: [-26.8, 1.35, 0.6], fov: 38 },
  'stadium.negKeeperShout': { position: [-29.8, 1.6, -2.8], target: [-33.15, 1.25, 0.3], fov: 42, trackBall: 0 },
  // Touchline rail: `followBallX` pans camera and target together so one angle
  // can hold a long move without leaving the ball at the frame edge.
  'stadium.tvFollowLow': { position: [8, 2.0, 23.0], target: [14, 1.15, 0], fov: 46, followBallX: 1.0 },
  'stadium.tvFollowHigh': { position: [10, 5.6, 30.0], target: [14, 1.0, 0], fov: 48, followBallX: 1.0 },
  // Side-on main camera: shooter left, goal and keeper right.
  'stadium.tvGantry': { position: [24.5, 6.2, 30.8], target: [28.6, 1.0, 0.0], fov: 42 },
  // Midfield main-stand camera for possession spells around the centre.
  'stadium.tvMidfield': { position: [1.0, 6.0, 30.5], target: [8.0, 1.0, 0.0], fov: 50 },
  // Mid-left companion for play between the centre circle and the -x half.
  'stadium.midfieldLeft': { position: [2.0, 4.2, 24.0], target: [-2.0, 1.1, 0.0], fov: 50 },
  // Reverse angle from above the cowshed roof on the -z side.
  'stadium.tvReverse': { position: [24.5, 4.3, -28.0], target: [28.6, 1.0, 0.0], fov: 42 },
  // Low pitch-side reverse under the cowshed roof.
  'stadium.tvReverseLow': { position: [23.0, 1.55, -25.8], target: [28.4, 1.05, 0.0], fov: 40 },
  // High behind the +x goal (clears the 7 m ball-stop net at x 42.8).
  'stadium.tvBehindGoalHigh': { position: [47.5, 10.2, 0.8], target: [29.5, 0.9, 0.0], fov: 40 },
  // Low behind the goal-line to the SIDE of the goal net (x > 40.8, |z| > 3.8):
  // looks past the net at the scorer instead of shooting through its mesh.
  'stadium.tvBehindNetLow': { position: [41.4, 1.45, 5.4], target: [29.0, 1.15, -1.2], fov: 48 },
  // Low near the +z touchline, diagonal look at the box.
  'stadium.tvTouchlineLow': { position: [16.5, 1.35, 23.0], target: [29.0, 1.1, -0.6], fov: 40 },
  // High from the corner-flag side above the touchline.
  'stadium.tvCornerHigh': { position: [37.6, 6.4, 19.5], target: [28.0, 0.95, -0.2], fov: 46 },
  // Tighter match-play cameras around the attacking third / centre so portrait
  // frames stay full of players instead of empty turf.
  'stadium.pitchCentreMid': { position: [-1.5, 3.6, 19.5], target: [5.0, 1.0, 1.5], fov: 44 },
  'stadium.attackBoxMid': { position: [19.5, 2.3, 10.5], target: [27.0, 1.15, 2.0], fov: 42 },
  'stadium.attackBoxLow': { position: [21.0, 1.2, 8.8], target: [29.0, 1.25, 0.8], fov: 40 },
  // Puncak Perak goal reaction: keeper, scorer and defending line in one frame,
  // clear of the net (no mesh lines across the lens).
  'stadium.goalPuncakReaction': { position: [25.5, 2.0, 6.0], target: [29.5, 1.2, 0.2], fov: 40 },
  // Full-squad match play (portrait-safe wide/mid/reverse angles).
  'stadium.matchMidWide': { position: [15.0, 2.6, 7.4], target: [24.6, 1.15, 0.5], fov: 48 },
  // Throw-in opening: elevated three-quarter from inside the pitch. The
  // thrower and receiver sit centre-frame with the stand behind them; the
  // roof poles at x +/-7/21, z 26.65 fall outside this frame.
  'stadium.throwInLow': { position: [8, 3.0, 12], target: [13.5, 1.3, 20], fov: 50 },
  // Midfield possession birds: high from the north side looking down on the
  // action zone x 13-21, z 8-19 so the ball is never hidden behind a player.
  'stadium.possessionHigh': { position: [16, 14, -10], target: [18, 0, 12], fov: 55 },
  // Closer cut-in of the same north bird for possession beats (larger players,
  // still the whole action zone + ball in frame).
  'stadium.possessionClose': { position: [20, 9, -4], target: [17, 0, 15], fov: 50 },
  'stadium.possessionReverse': { position: [26, 12, 28], target: [16, 1, 13], fov: 52 },
  // Tactical bird's-eye over the goalmouth: whole box, keeper and ball in one
  // read for set pieces and last-chance beats.
  'stadium.boxBird': { position: [16, 18, 16], target: [31.5, 0.5, 1.0], fov: 48 },
  // High diagonal from above the main stand roof holding the whole corner-to-box
  // flight: the ball stays in frame from the corner kick to the header.
  'stadium.cornerPlay': { position: [24, 10, 30], target: [33, 0.5, 8], fov: 52 },
  // Reverse bird from behind the goal: corner flight, header and keeper in one
  // read from the opposite side of cornerPlay.
  'stadium.cornerBird': { position: [33, 12, -16], target: [31, 0, 6], fov: 55 },
  // Corner-flag detail: the arc, flag and the taker arriving, then cut to the box.
  'stadium.cornerDetail': { position: [35.8, 1.55, 13.5], target: [33.6, 0.9, 21.4], fov: 36 },
  'stadium.matchReverseLow': { position: [32.2, 1.2, -4.6], target: [25.0, 1.18, 0.5], fov: 46 },
  'stadium.matchHigh': { position: [12.5, 5.8, 11.0], target: [24.5, 1.05, 0.5], fov: 50 },
  'stadium.celebrationSide': { position: [37.4, 3.9, -9.0], target: [27.6, 1.08, 0.9], fov: 42 },
  'stadium.celebrationFar': { position: [34.5, 3.2, 6.4], target: [28.5, 1.05, 1], fov: 46 },
  // Down from the main stand: the away team alone on Buluh's pitch.
  'stadium.celebrationStand': { position: [23, 5.2, 12], target: [28.5, 1.05, 1.2], fov: 46 },
  // Tight off the corner flag, terrace rail behind the scorer.
  'stadium.celebrationCorner': { position: [33.6, 1.35, -7.6], target: [28.2, 1.15, -1.9], fov: 44 },
  // Low hero angle under the celebration, zinc roof and night sky above.
  'stadium.celebrationTerraceLow': { position: [30.8, 1.6, -7.2], target: [28, 1.3, -1.8], fov: 44 },
  // The lone terrace seat (x 2.0, z -24.7) beside the owner at (2.75, -24):
  // a two-shot from the pitch side through a gap in the tin boards, then the
  // reverse from the terrace side. Both stay clear of the roof poles at
  // x +-4.8 / +-14.5 (z -25.7) and of the ad boards at z -23.5.
  'stadium.emptySeatOver': { position: [1.2, 1.7, -20.6], target: [2.5, 1.05, -24.3], fov: 46 },
  'stadium.emptySeatReverse': { position: [3.2, 2.4, -27.4], target: [2.2, 1.2, -24.2], fov: 46 },
  // Final whistle: low in front of the celebrating players, terrace behind.
  'stadium.championLow': { position: [2.4, 1, 7.2], target: [0, 1.15, 0.2], fov: 55 },
  'stadium.ownBenchStill': { position: [8.8, 1.85, 20.2], target: [6.1, 1.3, 25], fov: 40 },
  'stadium.fullTimeWide': { position: [-3, 2.8, -16.5], target: [0.8, 1.1, 1], fov: 50 },
  'stadium.terracePress': { position: [0.2, 1.75, -19.2], target: [2.7, 1.3, -24], fov: 40 },
  'stadium.terracePressClose': { position: [2.2, 1.7, -21.4], target: [2.75, 1.3, -24], fov: 34 },
  'stadium.terraceNight': { position: [4.6, 1.55, -20.2], target: [2.75, 1.35, -24], fov: 40 },
  // Seizure gate at the open end of the west boundary fence: chain, padlock,
  // paper notice. Camera sits outside the ground looking back at the stand.
  'stadium.gate': { position: [-46.5, 1.68, 42.2], target: [-46.5, 1.4, 35.2], fov: 40 },
  'stadium.gateLow': { position: [-45.2, 0.8, 40.2], target: [-46.4, 1.15, 35.2], fov: 46 },
  'stadium.gateWide': { position: [-40.5, 3.6, 45.5], target: [-46.5, 1.2, 35.0], fov: 50 },

  // --------------------------------------------------------------- dressing
  'dressing.wide': { position: [0, 2.9, 8.6], target: [0, 1.2, -1], fov: 55 },
  'dressing.ownerThreeQuarter': { position: [-3.9, 1.75, 3.4], target: [0.4, 1.2, -0.8], fov: 40 },
  'dressing.coachThreeQuarter': { position: [-0.4, 1.62, 3.4], target: [2.5, 1.2, -0.7], fov: 40 },
  // Half-time huddle speakers. Zul fronts the group at (-1.6, 0.4) facing
  // 0.4 rad: full-figure then waist-up from his front. Azam (#7) answers from
  // the left at (-3.5, 0.0) facing 0.5 rad; the coach stands at (2.5, -0.6).
  'dressing.zulMid': { position: [-0.35, 1.48, 3.75], target: [-1.6, 1.05, 0.4], fov: 36 },
  'dressing.zulClose': { position: [-0.37, 1.5, 3.05], target: [-1.6, 1.25, 0.4], fov: 36 },
  'dressing.azamMid': { position: [-1.25, 1.48, 3.35], target: [-3.5, 1.1, 0.0], fov: 36 },
  'dressing.coachClose': { position: [3.25, 1.5, 2.55], target: [2.5, 1.15, -0.5], fov: 36 },
  'dressing.lockerRow': { position: [0, 1.7, 0.4], target: [0, 1.5, -4.3], fov: 55 },
  'dressing.roomHigh': { position: [0, 3.5, 8.2], target: [0, 1, -1.5], fov: 52 },
  'dressing.benchLow': { position: [-3.4, 1.4, 1.8], target: [0, 0.7, -1.9], fov: 48 },
  // The captain's armband on the bench towel: a wide tease and the closing macro.
  'dressing.bandTease': { position: [-0.7, 1.0, -0.45], target: [0.02, 0.56, -1.95], fov: 38 },
  'dressing.bandMacro': { position: [0.7, 0.92, -0.45], target: [0, 0.56, -1.95], fov: 38 },

  // ------------------------------------------------------------ season 2 sets
  'boardroom.wide': { position: [0, 2.7, 8.4], target: [0, 1.2, -1.4], fov: 48 },
  'boardroom.headClose': { position: [0.42, 1.52, -2.05], target: [-0.02, 1.42, -3.55], fov: 35 },
  'boardroom.acrossTable': { position: [-4.7, 1.75, 3.3], target: [0.5, 1.2, -1.0], fov: 42 },
  // Vertical (9:16) framing. `fov` is vertical in three.js, so portrait
  // shots sit closer or use a narrower fov than the old landscape framing.
  // Marks: owner head of table (0, -3.55) facing +z; NEXUS rep right side
  // (1.45, -1.1) facing -x — his close-ups must sit in front (x < 1.45).
  'boardroom.twoShot': { position: [0.97, 1.64, 2.4], target: [0.84, 1.3, -2.3], fov: 44 },
  'boardroom.danielClose': { position: [-0.45, 1.52, -0.95], target: [1.45, 1.3, -1.1], fov: 38 },
  'boardroom.danielMid': { position: [-0.8, 1.55, -0.6], target: [1.45, 1.22, -1.1], fov: 42 },
  'boardroom.ownerMid': { position: [0.7, 1.5, -0.7], target: [-0.02, 1.28, -3.55], fov: 40 },
  'boardroom.ownerClose': { position: [0.45, 1.55, -1.6], target: [-0.03, 1.32, -3.55], fov: 38 },
  'boardroom.ownerWindow': { position: [0.9, 1.55, -1.3], target: [-0.2, 1.3, -3.55], fov: 40 },
  // Owner alone at the head of the table, low over the tabletop so the long
  // table leads to him and the night window behind.
  'boardroom.ownerAlone': { position: [0.85, 1.45, 1.9], target: [-0.25, 1.18, -3.5], fov: 40 },
  'boardroom.overShoulderDaniel': { position: [2.65, 1.68, 0.2], target: [-0.1, 1.32, -3.5], fov: 32 },
  'boardroom.overShoulderOwner': { position: [-0.55, 1.6, -4.18], target: [1.45, 1.3, -1.1], fov: 36 },
  'boardroom.tableLow': { position: [0.4, 1.08, 1.1], target: [0.15, 1.32, -3.5], fov: 40 },
  // File close-up from the left of the table so the speakerphone pod at
  // (0, 0.83, -2.0) no longer blocks the blue dossier at (-0.44, 0.83, -2.55).
  // Pulled back just enough to show the whole blue dossier and the printed
  // target sheet resting on it (0.27 x 0.205 m at y 0.855).
  'boardroom.folderClose': { position: [-0.95, 1.38, -1.55], target: [-0.42, 0.86, -2.5], fov: 34 },
  // Tight read of the printed target sheet on the dossier, owner and pod out of frame.
  'boardroom.targetSheet': { position: [-0.33, 1.1, -1.62], target: [-0.41, 0.85, -2.5], fov: 36 },
  // Diagonal insert along the night window: two mullions, floodlight pylons,
  // the covered stand and the striped pitch, owner out of frame. Far enough
  // back (z 1.35) that the whole window height is visible.
  'boardroom.windowStadium': { position: [-0.9, 1.55, 1.35], target: [-3.3, 2.0, -4.46], fov: 42 },
  'training_ground.wide': { position: [0, 2.7, 13.4], target: [0, 1.05, 0], fov: 46 },
  'training_ground.low': { position: [4.8, 0.95, 6.8], target: [0.6, 1.0, 0.5], fov: 44 },
  'training_ground.twoShot': { position: [-3.5, 1.6, 4.8], target: [0.7, 1.15, 0.7], fov: 40 },
  'bus.aisle': { position: [0, 1.82, 5.1], target: [0, 1.15, -2.4], fov: 52 },
  'bus.front': { position: [0.15, 1.7, -4.4], target: [0, 1.2, 1.9], fov: 46 },
  'mamak.wide': { position: [0, 2.35, 7.4], target: [0, 1.1, -1.4], fov: 46 },
  'mamak.table': { position: [0.2, 1.35, 2.1], target: [0, 1.15, 0.2], fov: 42 },
  'mamak.side': { position: [3.8, 1.6, 3.2], target: [-0.4, 1.15, 0.2], fov: 44 },
  'press_room.wide': { position: [0, 2.4, 6.8], target: [0, 1.25, -2.0], fov: 46 },
  'press_room.speaker': { position: [0.5, 1.55, 0.9], target: [0, 1.25, -2.4], fov: 40 },
  'press_room.reverse': { position: [2.2, 1.8, -2.9], target: [0, 1.2, 1.8], fov: 46 },
  'away_stadium.wide': { position: [-11, 4.2, 8.5], target: [8, 1.3, 20.5], fov: 50 },
  'away_stadium.touchline': { position: [4.2, 1.75, 18.6], target: [9.4, 1.3, 22.6], fov: 46 },
  'away_stadium.goalEnd': { position: [41, 3.2, 0], target: [32, 1.2, 0], fov: 42 },
  // Away stadium goal beats (goal at +x = 34, same geometry as the home set).
  'away_stadium.goalSide': { position: [21, 1.5, 9.2], target: [30.5, 1.0, -0.5], fov: 50 },
  'away_stadium.celebration': { position: [36.8, 2.6, -6.2], target: [27.5, 1.15, 0.4], fov: 46 },
  'away_stadium.celebrationFar': { position: [33.5, 3.0, 6.8], target: [27.5, 1.05, -0.4], fov: 46 },
  'away_stadium.farStand': { position: [12, 8.5, -30], target: [4, 1, 12], fov: 48 },
  'away_stadium.pitchLevel': { position: [15, 1.05, 6], target: [7, 1.15, 10], fov: 42 },
  // Post-match centre-circle beats (players standing at the centre spot).
  'away_stadium.centreLow': { position: [2.6, 1.15, 7.4], target: [0, 1.15, 0.2], fov: 52 },
  'away_stadium.centreSide': { position: [-7.4, 1.85, 3.0], target: [0.2, 1.1, 0.3], fov: 44 },
  'away_stadium.centreHigh': { position: [-3.0, 3.6, 10.2], target: [0.2, 1.05, 0.6], fov: 48 },
  // Goal-end action cluster (players at x 24-30, z -2..2.6 near the +x goal):
  // wide group, mid pair, close-ups and a reverse from the goal line.
  'away_stadium.attackWide': { position: [19.5, 2.5, 8.4], target: [26, 1.1, 0.4], fov: 46 },
  'away_stadium.attackMid': { position: [23.8, 1.7, 5.4], target: [27, 1.25, 0.9], fov: 44 },
  'away_stadium.attackClose': { position: [25.4, 1.5, 4.2], target: [27.8, 1.3, 1], fov: 36 },
  'away_stadium.closeLeft': { position: [21.6, 1.5, 4.2], target: [24.4, 1.3, 0.6], fov: 36 },
  'away_stadium.defenceLow': { position: [32, 1.35, 4.6], target: [25.6, 1.2, -0.3], fov: 44 },
  // Broadcast match-play and goal cameras for Kota Baja (Season 2 redesign).
  // Same televised vocabulary as the home ground: main-stand gantry, high
  // behind-goal, low behind-net, low reverse, touchline low and corner high.
  'away_stadium.tvWide': { position: [17.0, 7.6, 33.5], target: [27.0, 1.0, -0.5], fov: 52 },
  'away_stadium.tvGantry': { position: [24.5, 8.6, 32.8], target: [28.6, 1.0, 0.0], fov: 42 },
  'away_stadium.tvMidfield': { position: [1.0, 7.0, 32.5], target: [8.0, 1.0, 0.0], fov: 50 },
  'away_stadium.tvReverse': { position: [24.5, 6.4, -31.5], target: [28.6, 1.0, 0.0], fov: 42 },
  'away_stadium.tvReverseLow': { position: [23.5, 1.65, -25.3], target: [28.2, 1.05, 0.0], fov: 40 },
  'away_stadium.tvBehindGoalHigh': { position: [46.0, 9.0, 0.6], target: [29.5, 0.9, 0.0], fov: 42 },
  'away_stadium.tvBehindNetLow': { position: [39.0, 1.4, 4.8], target: [29.2, 1.15, -1.0], fov: 48 },
  'away_stadium.tvTouchlineLow': { position: [16.5, 1.35, 23.2], target: [29.0, 1.1, -0.6], fov: 40 },
  'away_stadium.tvCornerHigh': { position: [37.8, 6.6, 19.5], target: [28.0, 0.95, -0.2], fov: 46 },
  // Ep3 goal beats (Kota Baja's +x goal at 34, keeper facing -x).
  'away_stadium.goalNearPostLow': { position: [21.8, 0.9, -8.8], target: [31.0, 1.0, 0.5], fov: 54 },
  'away_stadium.goalSweepHigh': { position: [16.5, 6.4, 9.4], target: [30.6, 0.9, -0.3], fov: 52 },
  'away_stadium.goalBehindCornerLow': { position: [38.4, 1.2, 6.2], target: [31.0, 1.15, -0.3], fov: 50 },
  'away_stadium.goalHeaderHigh': { position: [14.8, 5.6, -10.2], target: [31.0, 1.15, 0.9], fov: 54 },
  'away_stadium.goalNearPostRoar': { position: [31.6, 2.9, 6.6], target: [27.9, 1.15, 1.1], fov: 46 },
  'away_stadium.goalRizalLowCorner': { position: [35.4, 1.3, 4.0], target: [27.4, 1.15, -1.2], fov: 46 },
  'away_stadium.goalNetRoar': { position: [36.9, 1.35, -4.4], target: [29.0, 1.16, 0.9], fov: 46 },
  'away_stadium.goalHeaderHighNeg': { position: [32.8, 3.6, -6.4], target: [28.4, 1.1, 0.6], fov: 46 },
  'away_stadium.rahmatNearPostClose': { position: [27.4, 1.9, -4.2], target: [28.6, 1.36, 1], fov: 42 },
  'away_stadium.rizalLowClose': { position: [26.8, 1.9, -6.8], target: [28, 1.36, -1.6], fov: 42 },
  'away_stadium.rahmatSecondClose': { position: [27.5, 1.9, -4.4], target: [28.7, 1.36, 0.8], fov: 42 },
  'away_stadium.rahmatThirdClose': { position: [27.6, 1.9, -4.8], target: [28.8, 1.36, 0.4], fov: 42 },
  // Both owner and coach at the away bench; full-squad play angles.
  'away_stadium.benchTwo': { position: [3.6, 1.7, 17.8], target: [8.0, 1.3, 22.25], fov: 42 },
  'away_stadium.squadWide': { position: [11.5, 2.9, 7.2], target: [23.5, 1.15, 0.6], fov: 48 },
  'away_stadium.squadHigh': { position: [8.0, 6.0, 11.5], target: [21.5, 1.05, 0.5], fov: 50 },
  'away_stadium.squadReverse': { position: [31.8, 1.25, -4.8], target: [24.4, 1.18, 0.6], fov: 46 },

  // ------------------------------------------------------------------ bus
  'bus.aisleLow': { position: [0, 1.05, 3.6], target: [0, 1.25, -3.2], fov: 44 },
  'bus.seatRow': { position: [0.95, 1.55, 3.3], target: [-0.25, 1.2, 0.4], fov: 42 },
  'bus.rearWide': { position: [-0.85, 2.02, 4.8], target: [0.3, 1.1, -2.0], fov: 48 },

  // ---------------------------------------------------------------- mamak
  'mamak.counter': { position: [-1.4, 1.15, 1.5], target: [1.4, 1.2, -2.8], fov: 46 },
  'mamak.low': { position: [-1.9, 0.95, 1.2], target: [0.2, 1.2, -0.2], fov: 44 },
  // Portrait-safe angles clear of Table front / Table left marks: the old
  // `mamak.table` / `mamak.low` sit directly behind those cast positions.
  'mamak.overTable': { position: [-1.55, 1.8, 3.9], target: [0.1, 1.02, 0.35], fov: 44 },
  'mamak.frontLow': { position: [-2.4, 1.05, 3.0], target: [0.2, 0.95, 0.35], fov: 40 },
  // The watcher's back table (Mazlan at [-3.6, -1.5]) clear of the hero table.
  'mamak.backTable': { position: [-0.8, 1.6, 3.0], target: [-3.4, 1.15, -1.35], fov: 42 },
  // Front-right two-shot: the seated hero table full in frame (Rizal #10
  // banquet near head (0, 1.68), owner behind facing camera), clear of the
  // old side preset's edge crop.
  'mamak.frontRight': { position: [1.6, 1.7, 5.4], target: [0.6, 1.15, -0.2], fov: 44 },
  // Banquet long table (axis along Z, centre (0,-0.3)): profile along the
  // rows from the east, and down-axis to the far-head owner over the near
  // head's shoulder (Rizal foreground soft edge, owner centre far).
  'mamak.banquetSide': { position: [4.6, 2.4, 1.6], target: [-0.6, 0.95, -0.6], fov: 44 },
  'mamak.banquetOwner': { position: [0.15, 1.75, 3.9], target: [0, 1.05, -2.28], fov: 42 },

  // ----------------------------------------------------------- press_room
  'press_room.close': { position: [-0.4, 1.5, -0.9], target: [0, 1.3, -2.95], fov: 38 },
  'press_room.side': { position: [4.2, 1.7, 2.2], target: [0, 1.25, -2.0], fov: 44 },

  // ------------------------------------------------------ training_ground
  'training_ground.mid': { position: [0.9, 1.6, 3.6], target: [0, 1.3, 0.1], fov: 38 },
  'training_ground.goal': { position: [1.5, 1.85, -10.8], target: [0, 1.1, 1.0], fov: 44 },
  // Portrait-safe front angles for the academy cast (owner [-2.75,1.9], coach
  // [-1.75,2.9], Aiman [-0.7,0.25], Iqbal [0.9,0.55]). Unlike the old mid /
  // low / twoShot presets, every camera sits in front of its subject, so no
  // back or shoulder blocks the lens.
  'training_ground.groupWide': { position: [-0.4, 2.55, 11.2], target: [-0.4, 1.15, 0.4], fov: 52 },
  'training_ground.runWide': { position: [-0.25, 2.05, 10.2], target: [-0.3, 1.1, 0.8], fov: 48 },
  'training_ground.highDrill': { position: [3.2, 4.2, 8.6], target: [-0.5, 1.0, 1.0], fov: 46 },
  'training_ground.kidsTwo': { position: [0.1, 1.45, 8.2], target: [0.1, 1.22, 0.4], fov: 38 },
  'training_ground.aimanClose': { position: [-0.15, 1.5, 4.2], target: [-0.7, 1.28, 0.25], fov: 32 },
  'training_ground.iqbalClose': { position: [1.75, 1.5, 4.2], target: [0.9, 1.28, 0.55], fov: 32 },
  'training_ground.lowHero': { position: [0.45, 0.72, 6.9], target: [0.1, 1.18, 0.4], fov: 42 },
  'training_ground.bossesTwo': { position: [-0.45, 1.55, 7.8], target: [-2.1, 1.18, 2.4], fov: 36 },
  'training_ground.ownerMid': { position: [-1.75, 1.5, 6.6], target: [-2.55, 1.18, 1.95], fov: 35 },
  'training_ground.coachMid': { position: [-0.2, 1.52, 7.6], target: [-1.65, 1.2, 2.9], fov: 36 },

  // ----------------------------------------------------------------- office
  'office.overDesk': { position: [0, 2.15, 1.8], target: [0, 1.25, -3.9], fov: 42 },
  'office.overDeskClose': { position: [2.6, 1.9, 1.2], target: [-0.6, 1.2, -4.9], fov: 44 },
  'office.deskThreeQuarter': { position: [2.6, 1.8, 4], target: [0, 1.15, -3.6], fov: 40 },
  'office.wide': { position: [0, 2.9, 10.4], target: [0, 1.25, -2], fov: 50 },
};

/** Turn a preset name (or `set.name` shorthand) into a camera object. */
export const resolveCamera = (setKey, value) => {
  if (!value) return null;
  if (typeof value === 'object') return value;
  const key = value.includes('.') ? value : `${setKey}.${value}`;
  const preset = SHOT_PRESETS[key];
  if (!preset) {
    throw new Error(`unknown camera preset "${key}" (see shared/shotPresets.js)`);
  }
  const cam = { position: [...preset.position], target: [...preset.target], fov: preset.fov };
  if (preset.trackBall !== undefined) cam.trackBall = preset.trackBall;
  if (preset.followBallX !== undefined) cam.followBallX = preset.followBallX;
  if (preset.followClamp !== undefined) cam.followClamp = preset.followClamp;
  if (preset.shake !== undefined) cam.shake = preset.shake;
  return cam;
};

/** A goal scene's first angle: a shot index or a camera preset. */
export const resolveShot = (setKey, value, fallbackShot = 0) => {
  if (typeof value === 'number') return { shot: value, camera: null };
  if (typeof value === 'string') return { shot: fallbackShot, camera: resolveCamera(setKey, value) };
  return { shot: fallbackShot, camera: null };
};
