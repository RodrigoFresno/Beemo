(function () {

	"use strict";

	BMO.audio = {
		lastPlayed: false, // clip name

		lastPlayedByGroup: {}, // group name points to clip name

		clips: {
			// Face
			'Ahh': {path: 'audio/Ahh.mp3', group: 'face'},
			'Ahh_2': {path: 'audio/Ahh_2.mp3', group: 'face'},
			'Ahhh': {path: 'audio/Ahhh.mp3', group: 'face'},
			'Angry': {path: 'audio/Angry.mp3', group: 'face'},
			'Bashful': {path: 'audio/Bashful.mp3', group: 'face'},
			'Bashful_2': {path: 'audio/Bashful_2.mp3', group: 'face'},
			// 'Buzz': {path: 'audio/Buzz.mp3', group: 'face'},
			// 'Dizzy': {path: 'audio/Dizzy.mp3', group: 'face'},
			// 'Falling': {path: 'audio/Falling.mp3', group: 'face'},
			'Giggle01': {path: 'audio/Giggle01.mp3', group: 'face'},
			'Giggle01_2': {path: 'audio/Giggle01_2.mp3', group: 'face'},
			'Ouch': {path: 'audio/Ouch.mp3', group: 'face'},
			'Sleep': {path: 'audio/Sleep.mp3', group: 'face'},
			'SquishFace': {path: 'audio/SquishFace.mp3', group: 'face'},
			'Whee': {path: 'audio/Whee.mp3', group: 'face'},
			'Whee_2': {path: 'audio/Whee_2.mp3', group: 'face'},
			'Whoa': {path: 'audio/Whoa.mp3', group: 'face'},
			'Whoa_2': {path: 'audio/Whoa_2.mp3', group: 'face'},
			'Ouch2': {path: 'audio/Poke02_2_OUCH2.mp3', group: 'face'},
			'Owww2': {path: 'audio/Poke01_2_owww2.mp3', group: 'face'},

			// Face (Conversation Parade)
			'Brow_Raise': {path: 'audio/Brow_Raise.mp3', group: 'face'},
			'Frown': {path: 'audio/Frown.mp3', group: 'face'},
			'Oh': {path: 'audio/Oh.mp3', group: 'face'},
			'Smile': {path: 'audio/Smile.mp3', group: 'face'},


			//
			//
			// Below are Talking VO clips used when Beemo's face is visible and playing a Talking animation
			// If you change the names below you will likely need to change the animation configurations of the Talking Animations in face.js and you'll also need to change the names of the audio clips used in the reactions in face.js
			//
			//

			// Face (App Tutorial Intro)
			'intro_hello': {path: 'audio/intro/Intro02_Hello_ItsMeBEEMO.mp3', group: 'face'},
			'intro_push_buttons': {path: 'audio/intro/HELP_App_Instructions02_touchMenu_items.mp3', group: 'face'},

			// Face (Reactions)
			'react_poke1': {path: 'audio/reactions/Poke05_MyFace.mp3', group: 'face'},
			'react_poke2': {path: 'audio/reactions/Poke06_BeGentle.mp3', group: 'face'},
			'react_poke3': {path: 'audio/reactions/Poke07_knockItOff.mp3', group: 'face'},
			'react_poke4': {path: 'audio/reactions/Poke08_whyAreYouPoking.mp3', group: 'face'},
			'react_tickle1': {path: 'audio/reactions/Tickle01_ThatTickles1.mp3', group: 'face'},
			'react_tickle2': {path: 'audio/reactions/Tickle01_ThatTickles2.mp3', group: 'face'},
			'react_tickle3': {path: 'audio/reactions/Tickle05_cutThatOut.mp3', group: 'face'},
			'react_tickle4': {path: 'audio/reactions/Tickle06_tooMuchTickling.mp3', group: 'face'},
			'react_accel1': {path: 'audio/reactions/Shake04_thatWasFun.mp3', group: 'face'},
			'react_accel2': {path: 'audio/reactions/Shake05_DancingMachine.mp3', group: 'face'},
			'react_accel3': {path: 'audio/reactions/Shake07_easyOnTheMerch.mp3', group: 'face'},
			'react_shake1': {path: 'audio/reactions/Shake06_dontShakeMeTooHard.mp3', group: 'face'},
			'react_shake2': {path: 'audio/reactions/Shake09_pleaseStopShakingBeemo.mp3', group: 'face'},
			'react_shake3': {path: 'audio/reactions/Shake07_easyOnTheMerch.mp3', group: 'face'},

			// Face (Random Idle Reactions)
			'idle1': {path: 'audio/reactions/Intro01_HELLO_there.mp3', group: 'face'},
			'idle2': {path: 'audio/reactions/Intro06_Its_beemo_Time.mp3', group: 'face'},
			'idle3': {path: 'audio/reactions/Game_Select09_Lets_Play.mp3', group: 'face'},
			'idle4': {path: 'audio/reactions/Other06_1_boopBoop.mp3', group: 'face'},

			// Music VO (Face visible in Music)
			'music_intro1': {path: 'music/audio/Music01_MUSIC.mp3', group: 'face'},
			'music_intro2': {path: 'music/audio/Music02_MakeMusicWithCircuitBoard.mp3', group: 'face'},
			'music_intro3': {path: 'music/audio/Music04_Like8bit.mp3', group: 'face'},
			'music_intro4': {path: 'music/audio/Music05_danceParty.mp3', group: 'face'},
			'music_intro5': {path: 'music/audio/Music10_chipTunes.mp3', group: 'face'},
			'music_intro6': {path: 'music/audio/Music11_bendCircuits.mp3', group: 'face'},
			'music_react1': {path: 'audio/reactions/Shake05_DancingMachine.mp3', group: 'face'},
			'music_react2': {path: 'music/audio/Music06_thatOneTickled.mp3', group: 'face'},
			'music_react3': {path: 'music/audio/Music07_soundsGood.mp3', group: 'face'},

			//
			// End Talking VO Clips
			//


			// UI (Menus, Buttons, etc)
			'uicancel': {path: 'audio/ui/menu_cancel.mp3'},
			'uiselect': {path: 'audio/ui/menu_select2.mp3', voices: 2},
			'uiconfirm': {path: 'audio/ui/menu_select.mp3'},


			// Instructions (formerly Help)
			'help1': {path: 'audio/help/HELP_App_Instructions04_d_pad.mp3', group: 'help'},
			'help2': {path: 'audio/help/HELP_App_Instructions05_select_btn.mp3', group: 'help'},
			'help3': {path: 'audio/help/HELP_Other29_touch_menu_items_alt.mp3', group: 'help'},
			'help4': {path: 'audio/help/HELP_App_push_triangle_Btn.mp3', group: 'help'},
			'help5': {path: 'audio/help/HELP_App_Instructions06_mainMenu_btn.mp3', group: 'help'},


			// Help Menu
			'helpmenu_intro1': {path: 'help/audio/Other03_word.mp3'},
			'helpmenu_intro2': {path: 'help/audio/Other18_makeAChoice.mp3'},
			'helpmenu_intro3': {path: 'help/audio/Other19_touchYourChoice.mp3'},


			// Generic Games Intros
			'game_intro1': {path: 'audio/games/General_Games01_whoWantsToPlayVideoGames.mp3'},
			'game_intro2': {path: 'audio/games/General_Games02_madeThisJustForYou.mp3'},


			// Games Win/Lose/Play Again
			'game_replay1': {path: 'audio/games/Player_Win09_DoYouWantToPLayAgain.mp3', group: 'games_etc'},
			'game_win1': {path: 'audio/games/Player_Win01_defeated_notDeleted.mp3', group: 'games_etc'},
			'game_win2': {path: 'audio/games/Player_Win02_youWin.mp3', group: 'games_etc'},
			'game_win3': {path: 'audio/games/Player_Win03_player1No1.mp3', group: 'games_etc'},
			'game_win4': {path: 'audio/games/Player_Win04_NiceJob.mp3', group: 'games_etc'},
			'game_win5': {path: 'audio/games/Player_Win05_youWonIt.mp3', group: 'games_etc'},
			'game_win6': {path: 'audio/games/Player_Win06_congratulations.mp3', group: 'games_etc'},
			'game_win7': {path: 'audio/games/Player_Win07_VICTORY.mp3', group: 'games_etc'},
			'game_win8': {path: 'audio/games/General_Games11_thatWasAWESOME.mp3', group: 'games_etc'},
			'game_lose1': {path: 'audio/games/General_Games29_PONEAGE.mp3', group: 'games_etc'},
			'game_lose2': {path: 'audio/games/Player_Lose01_iWin.mp3', group: 'games_etc'},
			'game_lose3': {path: 'audio/games/Player_Lose02_beemoWins.mp3', group: 'games_etc'},
			'game_lose4': {path: 'audio/games/Player_Lose03_bowToSensei.mp3', group: 'games_etc'},
			'game_lose5': {path: 'audio/games/Player_Lose04_BeemoNo_1.mp3', group: 'games_etc'},
			'game_lose6': {path: 'audio/games/Player_Lose05_TotalDomination.mp3', group: 'games_etc'},
			'game_lose7': {path: 'audio/games/Player_Lose06_betterLuckNextTime.mp3', group: 'games_etc'},
			'game_lose8': {path: 'audio/games/Player_Lose09_GAMEOVER.mp3', group: 'games_etc'},


			// Football
			'football_intro1': {path: 'football/audio/Game_Select03_proFootball1861.mp3'},
			'football_intro2': {path: 'football/audio/Game_Select04_profootball_alt2.mp3'},
			'football_intro3': {path: 'football/audio/Game_Select05_proFootball_alt1.mp3'},
			'football_move_player': {path: 'football/audio/Abe_move.mp3'},
			'football_move_cpu': {path: 'football/audio/Abe_move.mp3'},
			'abe-kick': {path: 'football/audio/hit.mp3'},
			'football_miss': {path: 'football/audio/kick_miss.mp3'},
			'football_hit': {path: 'football/audio/hit2.mp3'},
			'abe-throw': {path: 'football/audio/throw.mp3'},


			// Kompy
			'kompy_intro1': {path: 'kompy/audio/Game_Select01_KompiesKastle.mp3'},
			'kompy_intro2': {path: 'kompy/audio/General_Games04_kompiesKastle_alt1.mp3'},
			'kompy_jump': {path: 'kompy/audio/jump.mp3'},
			'kompy_fist': {path: 'kompy/audio/fist.mp3'},
			'kompy_sword': {path: 'kompy/audio/sword.mp3'},
			'kompy_hammer': {path: 'kompy/audio/hammer.mp3'},
			'kompy_mace': {path: 'kompy/audio/mace.mp3'},
			'kompy_enemy_death': {path: 'kompy/audio/dying_sound.mp3'},
			'kompy_death': {path: 'kompy/audio/lose_life.mp3'},
			'kompy_lose': {path: 'kompy/audio/lose_sound.mp3'},
			'kompy_new_life': {path: 'kompy/audio/new_life.mp3'},
			'kompy_acquire_key': {path: 'kompy/audio/acquire_key.mp3'},
			'kompy_acquire_weapon': {path: 'kompy/audio/acquire_weapon.mp3'},
			'kompy_door_open': {path: 'kompy/audio/door_open.mp3'},
			'kompy_boss_fireball': {path: 'kompy/audio/boss_fireball.mp3'},
			'kompy_boss_hit': {path: 'kompy/audio/boss_hit.mp3'},
			'kompy_boss_defeated': {path: 'kompy/audio/boss_defeated.mp3'},
			'kompy_smooch': {path: 'kompy/audio/smooch_Princess.mp3'},
			'kompy_win': {path: 'kompy/audio/win_sound.mp3'},
			'kompy_music': {path: 'kompy/audio/level1_loop_mixdown.mp3'},


			// Camera
			'camera_intro1': {path: 'camera/audio/Camera01_camera.mp3'},
			'camera_intro2': {path: 'camera/audio/Camera02_beemoIsCamera.mp3'},
			'camera_intro3': {path: 'camera/audio/Camera05_beemoCam.mp3'},
			'camera_enter': {path: 'camera/audio/camera_enter.mp3'},
			'camera_exit': {path: 'camera/audio/camera_exit.mp3'},


			// Alarms
			'alarms_intro': {path: 'alarms/audio/Alarms01.mp3'},
			'alarm_generic': {path: 'alarms/audio/alarm_generic.mp3', group: 'alarms'},
			'alarm_adventuretime': {path: 'alarms/audio/alarm_adventuretime.mp3', group: 'alarms'},
			'alarm_bus': {path: 'alarms/audio/alarm_bus.mp3', group: 'alarms'},
			'alarm_class': {path: 'alarms/audio/alarm_class.mp3', group: 'alarms'},
			'alarm_lesson': {path: 'alarms/audio/alarm_lesson.mp3', group: 'alarms'},
			'alarm_lunchtime': {path: 'alarms/audio/alarm_lunchtime.mp3', group: 'alarms'},
			'alarm_practise': {path: 'alarms/audio/alarm_practise.mp3', group: 'alarms'},
			'alarm_snack': {path: 'alarms/audio/alarm_snack.mp3', group: 'alarms'},
			'alarm_wake': {path: 'alarms/audio/alarm_wake.mp3', group: 'alarms'},

			'alarm_beemo': {path: 'alarms/audio/alarm_beemo.mp3', group: 'alarms'},
			'alarm_finn': {path: 'alarms/audio/alarm_finn.mp3', group: 'alarms'},
			'alarm_jake': {path: 'alarms/audio/alarm_jake.mp3', group: 'alarms'},
			'alarm_iceking': {path: 'alarms/audio/alarm_iceking.mp3', group: 'alarms'},
			'alarm_LSP': {path: 'alarms/audio/alarm_LSP.mp3', group: 'alarms'},
			'alarm_princessbubblegum': {path: 'alarms/audio/alarm_princessbubblegum.mp3', group: 'alarms'},
	

			// Music Sounds (Music VO is above in Talking VO section)
			'music_sb1_loop': {path: 'music/audio/sb1/1_loop.mp3'},
			'music_sb2_loop': {path: 'music/audio/sb2/2_loop.mp3'},
			'music_sb3_loop': {path: 'music/audio/sb3/3_loop.mp3'},
			'music_sb4_loop': {path: 'music/audio/sb4/4_loop.mp3'},
			'music_rb1_loop': {path: 'music/audio/rb1/1_rhythm_loop.mp3'},
			'music_rb2_loop': {path: 'music/audio/rb2/2_rhythm_loop.mp3'},
			'music_rb3_loop': {path: 'music/audio/rb3/3_rhythm_loop.mp3'},

			'music_sb1_o1_note1': {prestop: true, path: 'music/audio/sb1/1_octave1_bottom.mp3'},
			'music_sb1_o1_note2': {prestop: true, path: 'music/audio/sb1/1_octave1_left.mp3'},
			'music_sb1_o1_note3': {prestop: true, path: 'music/audio/sb1/1_octave1_right.mp3'},
			'music_sb1_o1_note4': {prestop: true, path: 'music/audio/sb1/1_octave1_top.mp3'},
			'music_sb1_o2_note1': {prestop: true, path: 'music/audio/sb1/1_octave2_bottom.mp3'},
			'music_sb1_o2_note2': {prestop: true, path: 'music/audio/sb1/1_octave2_left.mp3'},
			'music_sb1_o2_note3': {prestop: true, path: 'music/audio/sb1/1_octave2_right.mp3'},
			'music_sb1_o2_note4': {prestop: true, path: 'music/audio/sb1/1_octave2_top.mp3'},
			'music_sb1_o3_note1': {prestop: true, path: 'music/audio/sb1/1_octave3_bottom.mp3'},
			'music_sb1_o3_note2': {prestop: true, path: 'music/audio/sb1/1_octave3_left.mp3'},
			'music_sb1_o3_note3': {prestop: true, path: 'music/audio/sb1/1_octave3_right.mp3'},
			'music_sb1_o3_note4': {prestop: true, path: 'music/audio/sb1/1_octave3_top.mp3'},

			'music_sb2_o1_note1': {prestop: true, path: 'music/audio/sb2/2_octave1_bottom.mp3'},
			'music_sb2_o1_note2': {prestop: true, path: 'music/audio/sb2/2_octave1_left.mp3'},
			'music_sb2_o1_note3': {prestop: true, path: 'music/audio/sb2/2_octave1_right.mp3'},
			'music_sb2_o1_note4': {prestop: true, path: 'music/audio/sb2/2_octave1_top.mp3'},
			'music_sb2_o2_note1': {prestop: true, path: 'music/audio/sb2/2_octave2_bottom.mp3'},
			'music_sb2_o2_note2': {prestop: true, path: 'music/audio/sb2/2_octave2_left.mp3'},
			'music_sb2_o2_note3': {prestop: true, path: 'music/audio/sb2/2_octave2_right.mp3'},
			'music_sb2_o2_note4': {prestop: true, path: 'music/audio/sb2/2_octave2_top.mp3'},
			'music_sb2_o3_note1': {prestop: true, path: 'music/audio/sb2/2_octave3_bottom.mp3'},
			'music_sb2_o3_note2': {prestop: true, path: 'music/audio/sb2/2_octave3_left.mp3'},
			'music_sb2_o3_note3': {prestop: true, path: 'music/audio/sb2/2_octave3_right.mp3'},
			'music_sb2_o3_note4': {prestop: true, path: 'music/audio/sb2/2_octave3_top.mp3'},

			'music_sb3_o1_note1': {prestop: true, path: 'music/audio/sb3/3_octave1_bottom.mp3'},
			'music_sb3_o1_note2': {prestop: true, path: 'music/audio/sb3/3_octave1_left.mp3'},
			'music_sb3_o1_note3': {prestop: true, path: 'music/audio/sb3/3_octave1_right.mp3'},
			'music_sb3_o1_note4': {prestop: true, path: 'music/audio/sb3/3_octave1_top.mp3'},
			'music_sb3_o2_note1': {prestop: true, path: 'music/audio/sb3/3_octave2_bottom.mp3'},
			'music_sb3_o2_note2': {prestop: true, path: 'music/audio/sb3/3_octave2_left.mp3'},
			'music_sb3_o2_note3': {prestop: true, path: 'music/audio/sb3/3_octave2_right.mp3'},
			'music_sb3_o2_note4': {prestop: true, path: 'music/audio/sb3/3_octave2_top.mp3'},
			'music_sb3_o3_note1': {prestop: true, path: 'music/audio/sb3/3_octave3_bottom.mp3'},
			'music_sb3_o3_note2': {prestop: true, path: 'music/audio/sb3/3_octave3_left.mp3'},
			'music_sb3_o3_note3': {prestop: true, path: 'music/audio/sb3/3_octave3_right.mp3'},
			'music_sb3_o3_note4': {prestop: true, path: 'music/audio/sb3/3_octave3_top.mp3'},

			'music_sb4_o1_note1': {prestop: true, path: 'music/audio/sb4/4_octave1_bottom.mp3'},
			'music_sb4_o1_note2': {prestop: true, path: 'music/audio/sb4/4_octave1_left.mp3'},
			'music_sb4_o1_note3': {prestop: true, path: 'music/audio/sb4/4_octave1_right.mp3'},
			'music_sb4_o1_note4': {prestop: true, path: 'music/audio/sb4/4_octave1_top.mp3'},
			'music_sb4_o2_note1': {prestop: true, path: 'music/audio/sb4/4_octave2_bottom.mp3'},
			'music_sb4_o2_note2': {prestop: true, path: 'music/audio/sb4/4_octave2_left.mp3'},
			'music_sb4_o2_note3': {prestop: true, path: 'music/audio/sb4/4_octave2_right.mp3'},
			'music_sb4_o2_note4': {prestop: true, path: 'music/audio/sb4/4_octave2_top.mp3'},
			'music_sb4_o3_note1': {prestop: true, path: 'music/audio/sb4/4_octave3_bottom.mp3'},
			'music_sb4_o3_note2': {prestop: true, path: 'music/audio/sb4/4_octave3_left.mp3'},
			'music_sb4_o3_note3': {prestop: true, path: 'music/audio/sb4/4_octave3_right.mp3'},
			'music_sb4_o3_note4': {prestop: true, path: 'music/audio/sb4/4_octave3_top.mp3'},

			'music_rb1_cymbal': {prestop: true, path: 'music/audio/rb1/1_cymbal.mp3'},
			'music_rb1_kick': {prestop: true, path: 'music/audio/rb1/1_kick.mp3'},
			'music_rb1_snare': {prestop: true, path: 'music/audio/rb1/1_snare.mp3'},

			'music_rb2_cymbal': {prestop: true, path: 'music/audio/rb2/2_cymbal.mp3'},
			'music_rb2_kick': {prestop: true, path: 'music/audio/rb2/2_kick.mp3'},
			'music_rb2_snare': {prestop: true, path: 'music/audio/rb2/2_snare.mp3'},

			'music_rb3_cymbal': {prestop: true, path: 'music/audio/rb3/3_cymbal.mp3'},
			'music_rb3_kick': {prestop: true, path: 'music/audio/rb3/3_kick.mp3'},
			'music_rb3_snare': {prestop: true, path: 'music/audio/rb3/3_snare.mp3'},

			/*

			*/


			// Conversation Parade
			'parade_intro1': {path: 'parade/audio/Game_Select07_ConversationParade.mp3'},
			'parade_intro2': {path: 'parade/audio/Game_Select08_conversationParade_alt.mp3'},

			'parade_starters01': {path: 'parade/audio/Conversation_Parade_Starters01.mp3'},
			'parade_starters02': {path: 'parade/audio/Conversation_Parade_Starters02.mp3'},
			'parade_starters03': {path: 'parade/audio/Conversation_Parade_Starters03.mp3'},
			'parade_starters04': {path: 'parade/audio/Conversation_Parade_Starters04.mp3'},
			'parade_starters05': {path: 'parade/audio/Conversation_Parade_Starters05.mp3'},
			'parade_starters06': {path: 'parade/audio/Conversation_Parade_Starters06.mp3'},
			'parade_starters07': {path: 'parade/audio/Conversation_Parade_Starters07.mp3'},
			'parade_starters08': {path: 'parade/audio/Conversation_Parade_Starters08.mp3'},
			'parade_starters09': {path: 'parade/audio/Conversation_Parade_Starters09.mp3'},
			'parade_starters10': {path: 'parade/audio/Conversation_Parade_Starters10.mp3'},
			'parade_starters11': {path: 'parade/audio/Conversation_Parade_Starters11.mp3'},
			'parade_starters12': {path: 'parade/audio/Conversation_Parade_Starters12.mp3'},
			'parade_starters13': {path: 'parade/audio/Conversation_Parade_Starters13.mp3'},
			'parade_starters14': {path: 'parade/audio/Conversation_Parade_Starters14.mp3'},
			'parade_starters15': {path: 'parade/audio/Conversation_Parade_Starters15.mp3'},
			'parade_starters16': {path: 'parade/audio/Conversation_Parade_Starters16.mp3'},
			'parade_starters17': {path: 'parade/audio/Conversation_Parade_Starters17.mp3'},
			'parade_starters18': {path: 'parade/audio/Conversation_Parade_Starters18.mp3'},
			'parade_starters19': {path: 'parade/audio/Conversation_Parade_Starters19.mp3'},
			'parade_starters20': {path: 'parade/audio/Conversation_Parade_Starters20.mp3'},
			'parade_starters21': {path: 'parade/audio/Conversation_Parade_Starters21.mp3'},
			'parade_starters22': {path: 'parade/audio/Conversation_Parade_Starters22.mp3'},
			'parade_starters23': {path: 'parade/audio/Conversation_Parade_Starters23.mp3'},
			'parade_starters24': {path: 'parade/audio/Conversation_Parade_Starters24.mp3'},
			'parade_starters25': {path: 'parade/audio/Conversation_Parade_Starters25.mp3'},
			'parade_starters26': {path: 'parade/audio/Conversation_Parade_Starters26.mp3'},
			'parade_starters27': {path: 'parade/audio/Conversation_Parade_Starters27.mp3'},
			'parade_starters28': {path: 'parade/audio/Conversation_Parade_Starters28.mp3'},
			'parade_starters29': {path: 'parade/audio/Conversation_Parade_Starters29.mp3'},
			'parade_starters30': {path: 'parade/audio/Conversation_Parade_Starters30.mp3'},
			'parade_starters31': {path: 'parade/audio/Conversation_Parade_Starters31.mp3'},

			'parade_interested01': {path: 'parade/audio/Conversation_Parade_Interested01.mp3'},
			'parade_interested02': {path: 'parade/audio/Conversation_Parade_Interested02.mp3'},
			'parade_interested03': {path: 'parade/audio/Conversation_Parade_Interested03.mp3'},
			'parade_interested04': {path: 'parade/audio/Conversation_Parade_Interested04.mp3'},
			'parade_interested05': {path: 'parade/audio/Conversation_Parade_Interested05.mp3'},
			'parade_interested06': {path: 'parade/audio/Conversation_Parade_Interested06.mp3'},
			'parade_interested07': {path: 'parade/audio/Conversation_Parade_Interested07.mp3'},
			'parade_interested08': {path: 'parade/audio/Conversation_Parade_Interested08.mp3'},
			'parade_interested09': {path: 'parade/audio/Conversation_Parade_Interested09.mp3'},
			'parade_interested10': {path: 'parade/audio/Conversation_Parade_Interested10.mp3'},
			'parade_interested11': {path: 'parade/audio/Conversation_Parade_Interested11.mp3'},
			'parade_interested12': {path: 'parade/audio/Conversation_Parade_Interested12.mp3'},
			'parade_interested13': {path: 'parade/audio/Conversation_Parade_Interested13.mp3'},
			'parade_interested14': {path: 'parade/audio/Conversation_Parade_Interested14.mp3'},
			'parade_interested15': {path: 'parade/audio/Conversation_Parade_Interested15.mp3'},
			'parade_interested16': {path: 'parade/audio/Conversation_Parade_Interested16.mp3'},

			'parade_bored01': {path: 'parade/audio/Conversation_Parade_Bored01.mp3'},
			'parade_bored02': {path: 'parade/audio/Conversation_Parade_Bored02.mp3'},
			'parade_bored03': {path: 'parade/audio/Conversation_Parade_Bored03.mp3'},
			'parade_bored04': {path: 'parade/audio/Conversation_Parade_Bored04.mp3'},
			'parade_bored05': {path: 'parade/audio/Conversation_Parade_Bored05.mp3'},
			'parade_bored06': {path: 'parade/audio/Conversation_Parade_Bored06.mp3'},
			'parade_bored07': {path: 'parade/audio/Conversation_Parade_Bored07.mp3'},
			'parade_bored08': {path: 'parade/audio/Conversation_Parade_Bored08.mp3'},
			'parade_bored09': {path: 'parade/audio/Conversation_Parade_Bored09.mp3'},
			'parade_bored10': {path: 'parade/audio/Conversation_Parade_Bored10.mp3'},
			'parade_bored11': {path: 'parade/audio/Conversation_Parade_Bored11.mp3'},
			'parade_bored12': {path: 'parade/audio/Conversation_Parade_Bored12.mp3'},
			'parade_bored13': {path: 'parade/audio/Conversation_Parade_Bored13.mp3'},
			'parade_bored14': {path: 'parade/audio/Conversation_Parade_Bored14.mp3'},
			'parade_bored15': {path: 'parade/audio/Conversation_Parade_Bored15.mp3'},
			'parade_bored16': {path: 'parade/audio/Conversation_Parade_Bored16.mp3'},

			'parade_random01': {path: 'parade/audio/Conversation_Parade_Random01.mp3'},
			'parade_random03': {path: 'parade/audio/Conversation_Parade_Random03.mp3'},

			'parade_sleep01': {path: 'parade/audio/Conversation_Parade_Sleep01.mp3'},
			'parade_sleep02': {path: 'parade/audio/Conversation_Parade_Sleep02.mp3'},
			'parade_sleep03': {path: 'parade/audio/Conversation_Parade_Sleep03.mp3'},
			'parade_sleep04': {path: 'parade/audio/Conversation_Parade_Sleep04.mp3'},

			'parade_wake01': {path: 'parade/audio/Conversation_Parade_Wake01.mp3'},
			'parade_wake02': {path: 'parade/audio/Conversation_Parade_Wake02.mp3'},
			'parade_wake03': {path: 'parade/audio/Conversation_Parade_Wake03.mp3'},
			'parade_wake04': {path: 'parade/audio/Conversation_Parade_Wake04.mp3'},


			// Soundboard
			'soundboard_intro1': {path: 'soundboard/audio/MainMenu_soundboard_Promotion10.mp3'},
			'soundboard_intro2': {path: 'soundboard/audio/MainMenu_Soundboard01.mp3'},
			'soundboard_intro3': {path: 'soundboard/audio/Soundboard04_lookWhosTalking.mp3'},

			'bmo_1_ItsBMOTime': {path: 'soundboard/audio/bmo/Intro06.mp3', group: 'sb'},
			'bmo_2_PlayVideogames': {path: 'soundboard/audio/bmo/General_Games01.mp3', group: 'sb'},
			'bmo_3_DancingMachine': {path: 'soundboard/audio/bmo/Shake05.mp3', group: 'sb'},
			'bmo_4_ReadyDanceParty': {path: 'soundboard/audio/bmo/Music05.mp3', group: 'sb'},
			'bmo_5_BeingTooBoring': {path: 'parade/audio/Conversation_Parade_Bored16.mp3', group: 'sb'},
			'bmo_6_ThatsTerrible': {path: 'parade/audio/Conversation_Parade_Bored11.mp3', group: 'sb'},
			'bmo_7_ThatDOESCompute': {path: 'parade/audio/Conversation_Parade_Interested09.mp3', group: 'sb'},
			'bmo_8_ThatsFantastic': {path: 'parade/audio/Conversation_Parade_Interested08.mp3', group: 'sb'},
			'bmo_9_TalkingLorraine': {path: 'parade/audio/Conversation_Parade_Random01.mp3', group: 'sb'},
			'bmo_10_EatingPizza': {path: 'parade/audio/Conversation_Parade_Random03.mp3', group: 'sb'},
			'bmo_11_StateChamp': {path: 'soundboard/audio/bmo/Player_Win06.mp3', group: 'sb'},
			'bmo_12_BMOLikes': {path: 'soundboard/audio/bmo/Camera13.mp3', group: 'sb'},
			'finn_1_Bam': {path: 'soundboard/audio/finn/1_Bam.mp3', group: 'sb'},
			'finn_2_ComeOverHere': {path: 'soundboard/audio/finn/2_ComeOverHere.mp3', group: 'sb'},
			'finn_3_Diggy': {path: 'soundboard/audio/finn/3_Diggy.mp3', group: 'sb'},
			'finn_4_DooDoo': {path: 'soundboard/audio/finn/4_DooDoo.mp3', group: 'sb'},
			'finn_5_ItsVampire': {path: 'soundboard/audio/finn/5_ItsVampire.mp3', group: 'sb'},
			'finn_6_MathThis': {path: 'soundboard/audio/finn/6_MathThis.mp3', group: 'sb'},
			'finn_7_NoOneFlicks': {path: 'soundboard/audio/finn/7_NoOneFlicks.mp3', group: 'sb'},
			'finn_8_OhGlobMan': {path: 'soundboard/audio/finn/8_OhGlobMan.mp3', group: 'sb'},
			'finn_9_PooBrain': {path: 'soundboard/audio/finn/9_PooBrain.mp3', group: 'sb'},
			'finn_10_ReleaseFinnBomb': {path: 'soundboard/audio/finn/10_ReleaseFinnBomb.mp3', group: 'sb'},
			'finn_11_SeeYouNightosphere': {path: 'soundboard/audio/finn/11_SeeYouNightosphere.mp3', group: 'sb'},
			'finn_12_Skadow': {path: 'soundboard/audio/finn/12_Skadow.mp3', group: 'sb'},
			'finn_13_SoProtected': {path: 'soundboard/audio/finn/13_SoProtected.mp3', group: 'sb'},
			'finn_14_SuperGood': {path: 'soundboard/audio/finn/14_SuperGood.mp3', group: 'sb'},
			'finn_15_ThankYouPB': {path: 'soundboard/audio/finn/15_ThankYouPB.mp3', group: 'sb'},
			'finn_16_ThatsGross': {path: 'soundboard/audio/finn/16_ThatsGross.mp3', group: 'sb'},
			'finn_17_Warcry': {path: 'soundboard/audio/finn/17_Warcry.mp3', group: 'sb'},
			'finn_18_YayKnights': {path: 'soundboard/audio/finn/18_YayKnights.mp3', group: 'sb'},
			'jake_1_CheckPlease': {path: 'soundboard/audio/jake/1_CheckPlease.mp3', group: 'sb'},
			'jake_2_DieUnholy': {path: 'soundboard/audio/jake/2_DieUnholy.mp3', group: 'sb'},
			'jake_3_FinnJakeStyle': {path: 'soundboard/audio/jake/3_FinnJakeStyle.mp3', group: 'sb'},
			'jake_4_OhMyGrod': {path: 'soundboard/audio/jake/4_OhMyGrod.mp3', group: 'sb'},
			'jake_5_Romance': {path: 'soundboard/audio/jake/5_Romance.mp3', group: 'sb'},
			'jake_6_ScaresFilling': {path: 'soundboard/audio/jake/6_ScaresFilling.mp3', group: 'sb'},
			'jake_7_Skadow': {path: 'soundboard/audio/jake/7_Skadow.mp3', group: 'sb'},
			'jake_8_Suspense': {path: 'soundboard/audio/jake/8_Suspense.mp3', group: 'sb'},
			'jake_9_TakeBath': {path: 'soundboard/audio/jake/9_TakeBath.mp3', group: 'sb'},
			'jake_10_ThisHorseWhack': {path: 'soundboard/audio/jake/10_ThisHorseWhack.mp3', group: 'sb'},
			'jake_11_TossJakesploder': {path: 'soundboard/audio/jake/11_TossJakesploder.mp3', group: 'sb'},
			'jake_12_WhatABumbleberry': {path: 'soundboard/audio/jake/12_WhatABumbleberry.mp3', group: 'sb'},
			'iceking_1_BeautifulPrincess': {path: 'soundboard/audio/iceking/1_BeautifulPrincess.mp3', group: 'sb'},
			'iceking_2_Humming': {path: 'soundboard/audio/iceking/2_Humming.mp3', group: 'sb'},
			'iceking_3_IceKingFine': {path: 'soundboard/audio/iceking/3_IceKingFine.mp3', group: 'sb'},
			'iceking_4_IsSomeone': {path: 'soundboard/audio/iceking/4_IsSomeone.mp3', group: 'sb'},
			'iceking_5_NeverTakeAlive': {path: 'soundboard/audio/iceking/5_NeverTakeAlive.mp3', group: 'sb'},
			'iceking_6_PhoneSound': {path: 'soundboard/audio/iceking/6_PhoneSound.mp3', group: 'sb'},
			'iceking_7_RaisedFrostyDander': {path: 'soundboard/audio/iceking/7_RaisedFrostyDander.mp3', group: 'sb'},
			'iceking_8_Scream': {path: 'soundboard/audio/iceking/8_Scream.mp3', group: 'sb'},
			'iceking_9_Smooth': {path: 'soundboard/audio/iceking/9_Smooth.mp3', group: 'sb'},
			'iceking_10_SoiledTunic': {path: 'soundboard/audio/iceking/10_SoiledTunic.mp3', group: 'sb'},
			'iceking_11_StillNotHappy': {path: 'soundboard/audio/iceking/11_StillNotHappy.mp3', group: 'sb'},
			'iceking_12_WantHappy': {path: 'soundboard/audio/iceking/12_WantHappy.mp3', group: 'sb'},
			'lsp_1_DramaBomb': {path: 'soundboard/audio/lsp/1_DramaBomb.mp3', group: 'sb'},
			'lsp_2_GetTouchFeelings': {path: 'soundboard/audio/lsp/2_GetTouchFeelings.mp3', group: 'sb'},
			'lsp_3_HeyImHere': {path: 'soundboard/audio/lsp/3_HeyImHere.mp3', group: 'sb'},
			'lsp_4_LookHot': {path: 'soundboard/audio/lsp/4_LookHot.mp3', group: 'sb'},
			'lsp_5_OhMyGlob': {path: 'soundboard/audio/lsp/5_OhMyGlob.mp3', group: 'sb'},
			'lsp_6_OhYeah': {path: 'soundboard/audio/lsp/6_OhYeah.mp3', group: 'sb'},
			'lsp_7_Smooth': {path: 'soundboard/audio/lsp/7_Smooth.mp3', group: 'sb'},
			'lsp_8_ThisBod': {path: 'soundboard/audio/lsp/8_ThisBod.mp3', group: 'sb'},
			'lsp_9_TimeLife': {path: 'soundboard/audio/lsp/9_TimeLife.mp3', group: 'sb'},
			'lsp_10_WhatTheLump': {path: 'soundboard/audio/lsp/10_WhatTheLump.mp3', group: 'sb'},
			'lsp_11_WhatTheStuff': {path: 'soundboard/audio/lsp/11_WhatTheStuff.mp3', group: 'sb'},
			'lsp_12_WhyDoThat': {path: 'soundboard/audio/lsp/12_WhyDoThat.mp3', group: 'sb'},
			'bubblegum_1_Aufwiedersehen': {path: 'soundboard/audio/bubblegum/1_AthenasIn.mp3', group: 'sb'},
			'bubblegum_2_AwFudge': {path: 'soundboard/audio/bubblegum/2_AwFudge.mp3', group: 'sb'},
			'bubblegum_3_Awesome': {path: 'soundboard/audio/bubblegum/3_Awesome.mp3', group: 'sb'},
			'bubblegum_4_BeCareful': {path: 'soundboard/audio/bubblegum/4_BeCareful.mp3', group: 'sb'},
			'bubblegum_5_CheckPlease': {path: 'soundboard/audio/bubblegum/5_CheckPlease.mp3', group: 'sb'},
			'bubblegum_6_ILovePink': {path: 'soundboard/audio/bubblegum/6_ILovePink.mp3', group: 'sb'},
			'bubblegum_7_LookOut': {path: 'soundboard/audio/bubblegum/7_LookOut.mp3', group: 'sb'},
			'bubblegum_8_MySpaghetti': {path: 'soundboard/audio/bubblegum/8_MySpaghetti.mp3', group: 'sb'},
			'bubblegum_9_NoHardFeelings': {path: 'soundboard/audio/bubblegum/9_NoHardFeelings.mp3', group: 'sb'},
			'bubblegum_10_Skree': {path: 'soundboard/audio/bubblegum/10_Skree.mp3', group: 'sb'},
			'bubblegum_11_Sneeze': {path: 'soundboard/audio/bubblegum/11_Sneeze.mp3', group: 'sb'},
			'bubblegum_12_ThatWasAwesome': {path: 'soundboard/audio/bubblegum/12_ThatWasAwesome.mp3', group: 'sb'},
			'bubblegum_13_WhatHaveYouDone': {path: 'soundboard/audio/bubblegum/13_WhatHaveYouDone.mp3', group: 'sb'},
			'bubblegum_14_WhatTheHey': {path: 'soundboard/audio/bubblegum/14_WhatTheHey.mp3', group: 'sb'},
			'bubblegum_15_WhatWasPoint': {path: 'soundboard/audio/bubblegum/15_WhatWasPoint.mp3', group: 'sb'},
			'bubblegum_16_YouGuysBest': {path: 'soundboard/audio/bubblegum/16_YouGuysBest.mp3', group: 'sb'},
 
             'marceline_1_EmotionalExhaust': {path: 'soundboard/audio/marceline/MarcieAudio_01.mp3', group: 'sb'},
             'marceline_2_MalosoSpiritum': {path: 'soundboard/audio/marceline/MarcieAudio_02.mp3', group: 'sb'},
             'marceline_3_VampireKick': {path: 'soundboard/audio/marceline/MarcieAudio_03.mp3', group: 'sb'},
             'marceline_4_StopActingCrazy': {path: 'soundboard/audio/marceline/MarcieAudio_04.mp3', group: 'sb'},
             'marceline_5_StuffLikeWhat': {path: 'soundboard/audio/marceline/MarcieAudio_05.mp3', group: 'sb'},
             'marceline_6_LeadEvilArmy': {path: 'soundboard/audio/marceline/MarcieAudio_06.mp3', group: 'sb'},
             'marceline_7_StranglePixies': {path: 'soundboard/audio/marceline/MarcieAudio_07.mp3', group: 'sb'},
             'marceline_8_HelpBeFunny': {path: 'soundboard/audio/marceline/MarcieAudio_08.mp3', group: 'sb'},
             'marceline_9_RockPaperGhosts': {path: 'soundboard/audio/marceline/MarcieAudio_09.mp3', group: 'sb'},
             'marceline_10_OverYouPsycho': {path: 'soundboard/audio/marceline/MarcieAudio_10.mp3', group: 'sb'},
             'marceline_11_EvilLaugh': {path: 'soundboard/audio/marceline/MarcieAudio_11.mp3', group: 'sb'},


			// Ringtones
			'ringtones_intro1': {path: 'ringtones/audio/Ringtones01_ringtones.mp3'},
			'ringtones_intro2': {path: 'ringtones/audio/Ringtones02_ringRingRing.mp3'},
			'checkplease': {path: 'ringtones/audio/CheckPlease_FINAL.mp3', group: 'rt'},
			'dramabomb': {path: 'ringtones/audio/DramaBomb_FINAL.mp3', group: 'rt'},
			'partystarted': {path: 'ringtones/audio/Finn_PartyStarted_FINAL.mp3', group: 'rt'},
			'heygirl': {path: 'ringtones/audio/HeyGirlHeyGirl_FINAL.mp3', group: 'rt'},
			'punchabuns': {path: 'ringtones/audio/PunchaYoBuns_FINAL.mp3', group: 'rt'},


			// Wallpaper
			'wallpaper_intro1': {path: 'wallpaper/audio/MainMenu_Wallpapers01.mp3'},
			'wallpaper_intro2': {path: 'wallpaper/audio/Wallpapers02_putThemOnYourScreen.mp3'},
			'wallpaper_intro3': {path: 'wallpaper/audio/Wallpapers03_paperAllOverYourWall.mp3'},
			'wallpaper_intro4': {path: 'wallpaper/audio/Wallpapers04_specialWallpapers.mp3'}
		},

		sets: {
			'bmos': [],

			'home': [
				'uicancel',
				'uiselect',
				'uiconfirm'
			],

			'face': [
				'Ahh',
				'Ahh_2',
				'Ahhh',
				'Angry',
				'Bashful',
				'Bashful_2',
				'Brow_Raise',
				// 'Buzz',
				// 'Dizzy',
				// 'Falling',
				'Frown',
				'Giggle01',
				'Giggle01_2',
				'Oh',
				'Ouch',
				'Sleep',
				'Smile',
				'SquishFace',
				'Whee',
				'Whee_2',
				'Whoa',
				'Whoa_2',
				'Ouch2',
				'Owww2'
			],

			'intro': [
				'intro_hello',
				'intro_push_buttons'
			],

			'instructions': [
				'help1',
				'help2',
				'help3',
				'help4',
				'help5'
			],

			'helpmenu': [
				{'helpmenu_intro': ['helpmenu_intro1', 'helpmenu_intro2', 'helpmenu_intro3']}
			],

			'football': [
				// Load one from list at random
				{'football_intro': ['game_intro1', 'game_intro2', 'football_intro1', 'football_intro2', 'football_intro3']},
				'football_move_player',
				'football_move_cpu',
				'abe-kick',
				'football_miss',
				'football_hit',
				'abe-throw'
			],

			'football_match': [
				{'football_win': ['game_win1', 'game_win2', 'game_win3', 'game_win4', 'game_win5', 'game_win6', 'game_win7', 'game_win8']},
				{'football_lose': ['game_lose1', 'game_lose2', 'game_lose3', 'game_lose4', 'game_lose5', 'game_lose6', 'game_lose7', 'game_lose8']},
				{'football_replay': ['game_replay1']},
			],

			'kompy': [
				{'kompy_intro': ['game_intro1', 'game_intro2', 'kompy_intro1', 'kompy_intro2']},
				'kompy_jump',
				'kompy_fist',
				'kompy_sword',
				'kompy_hammer',
				'kompy_mace',
				'kompy_enemy_death',
				'kompy_death',
				'kompy_lose',
				'kompy_new_life',
				'kompy_acquire_key',
				'kompy_acquire_weapon',
				'kompy_door_open',
				'kompy_boss_fireball',
				'kompy_boss_hit',
				'kompy_boss_defeated',
				'kompy_smooch',
				'kompy_win',
				'kompy_music'
			],

			'parade': [
				{'parade_intro': ['game_intro1', 'game_intro2', 'parade_intro1', 'parade_intro2']}
			],

			'camera': [
				{'camera_intro': ['camera_intro1', 'camera_intro2', 'camera_intro3']},
				'camera_enter',
				'camera_exit'
			],

			'alarms': [
				'alarms_intro',
				'alarm_generic',
				'alarm_adventuretime',
				'alarm_bus',
				'alarm_class',
				'alarm_lesson',
				'alarm_lunchtime',
				'alarm_practise',
				'alarm_snack',
				'alarm_wake',
				'alarm_beemo',
				'alarm_finn',
				'alarm_jake',
				'alarm_iceking',
				'alarm_LSP',
				'alarm_princessbubblegum',
			],

			/* Legacy 'music' set (beat/melody/alt-note WAVs) removed in web build: it was commented out and its files are not shipped. */

			'music_loops': [
				'music_sb1_loop',
				'music_sb2_loop',
				'music_sb3_loop',
				'music_sb4_loop',
				'music_rb1_loop',
				'music_rb2_loop',
				'music_rb3_loop'
			],

			'music_all': [
				'music_sb1_o1_note1',
				'music_sb1_o1_note2',
				'music_sb1_o1_note3',
				'music_sb1_o1_note4',
				'music_sb1_o2_note1',
				'music_sb1_o2_note2',
				'music_sb1_o2_note3',
				'music_sb1_o2_note4',
				'music_sb1_o3_note1',
				'music_sb1_o3_note2',
				'music_sb1_o3_note3',
				'music_sb1_o3_note4',

				'music_sb2_o1_note1',
				'music_sb2_o1_note2',
				'music_sb2_o1_note3',
				'music_sb2_o1_note4',
				'music_sb2_o2_note1',
				'music_sb2_o2_note2',
				'music_sb2_o2_note3',
				'music_sb2_o2_note4',
				'music_sb2_o3_note1',
				'music_sb2_o3_note2',
				'music_sb2_o3_note3',
				'music_sb2_o3_note4',

				'music_sb3_o1_note1',
				'music_sb3_o1_note2',
				'music_sb3_o1_note3',
				'music_sb3_o1_note4',
				'music_sb3_o2_note1',
				'music_sb3_o2_note2',
				'music_sb3_o2_note3',
				'music_sb3_o2_note4',
				'music_sb3_o3_note1',
				'music_sb3_o3_note2',
				'music_sb3_o3_note3',
				'music_sb3_o3_note4',

				'music_sb4_o1_note1',
				'music_sb4_o1_note2',
				'music_sb4_o1_note3',
				'music_sb4_o1_note4',
				'music_sb4_o2_note1',
				'music_sb4_o2_note2',
				'music_sb4_o2_note3',
				'music_sb4_o2_note4',
				'music_sb4_o3_note1',
				'music_sb4_o3_note2',
				'music_sb4_o3_note3',
				'music_sb4_o3_note4',

				'music_rb1_cymbal',
				'music_rb1_kick',
				'music_rb1_snare',

				'music_rb2_cymbal',
				'music_rb2_kick',
				'music_rb2_snare',

				'music_rb3_cymbal',
				'music_rb3_kick',
				'music_rb3_snare'
			],

			'soundboard': [
				{'soundboard_intro': ['soundboard_intro1', 'soundboard_intro2', 'soundboard_intro3']}
			],

			'sb_bmo': [
				'bmo_1_ItsBMOTime',
				'bmo_2_PlayVideogames',
				'bmo_3_DancingMachine',
				'bmo_4_ReadyDanceParty',
				'bmo_5_BeingTooBoring',
				'bmo_6_ThatsTerrible',
				'bmo_7_ThatDOESCompute',
				'bmo_8_ThatsFantastic',
				'bmo_9_TalkingLorraine',
				'bmo_10_EatingPizza',
				'bmo_11_StateChamp',
				'bmo_12_BMOLikes'
			],

			'sb_finn': [
				'finn_1_Bam',
				'finn_2_ComeOverHere',
				'finn_3_Diggy',
				'finn_4_DooDoo',
				'finn_5_ItsVampire',
				'finn_6_MathThis',
				'finn_7_NoOneFlicks',
				'finn_8_OhGlobMan',
				'finn_9_PooBrain',
				'finn_10_ReleaseFinnBomb',
				'finn_11_SeeYouNightosphere',
				'finn_12_Skadow',
				'finn_13_SoProtected',
				'finn_14_SuperGood',
				'finn_15_ThankYouPB',
				'finn_16_ThatsGross',
				'finn_17_Warcry',
				'finn_18_YayKnights'
			],

			'sb_jake': [
				'jake_1_CheckPlease',
				'jake_2_DieUnholy',
				'jake_3_FinnJakeStyle',
				'jake_4_OhMyGrod',
				'jake_5_Romance',
				'jake_6_ScaresFilling',
				'jake_7_Skadow',
				'jake_8_Suspense',
				'jake_9_TakeBath',
				'jake_10_ThisHorseWhack',
				'jake_11_TossJakesploder',
				'jake_12_WhatABumbleberry'
			],

			'sb_iceking': [
				'iceking_1_BeautifulPrincess',
				'iceking_2_Humming',
				'iceking_3_IceKingFine',
				'iceking_4_IsSomeone',
				'iceking_5_NeverTakeAlive',
				'iceking_6_PhoneSound',
				'iceking_7_RaisedFrostyDander',
				'iceking_8_Scream',
				'iceking_9_Smooth',
				'iceking_10_SoiledTunic',
				'iceking_11_StillNotHappy',
				'iceking_12_WantHappy'
			],

			'sb_lsp': [
				'lsp_1_DramaBomb',
				'lsp_2_GetTouchFeelings',
				'lsp_3_HeyImHere',
				'lsp_4_LookHot',
				'lsp_5_OhMyGlob',
				'lsp_6_OhYeah',
				'lsp_7_Smooth',
				'lsp_8_ThisBod',
				'lsp_9_TimeLife',
				'lsp_10_WhatTheLump',
				'lsp_11_WhatTheStuff',
				'lsp_12_WhyDoThat'
			],

			'sb_bubblegum': [
				'bubblegum_1_Aufwiedersehen',
				'bubblegum_2_AwFudge',
				'bubblegum_3_Awesome',
				'bubblegum_4_BeCareful',
				'bubblegum_5_CheckPlease',
				'bubblegum_6_ILovePink',
				'bubblegum_7_LookOut',
				'bubblegum_8_MySpaghetti',
				'bubblegum_9_NoHardFeelings',
				'bubblegum_10_Skree',
				'bubblegum_11_Sneeze',
				'bubblegum_12_ThatWasAwesome',
				'bubblegum_13_WhatHaveYouDone',
				'bubblegum_14_WhatTheHey',
				'bubblegum_15_WhatWasPoint',
				'bubblegum_16_YouGuysBest'
			],
			
            'sb_marceline': [
                 'marceline_1_EmotionalExhaust',
                 'marceline_2_MalosoSpiritum',
                 'marceline_3_VampireKick',
                 'marceline_4_StopActingCrazy',
                 'marceline_5_StuffLikeWhat',
                 'marceline_6_LeadEvilArmy',
                 'marceline_7_StranglePixies',
                 'marceline_8_HelpBeFunny',
                 'marceline_9_RockPaperGhosts',
                 'marceline_10_OverYouPsycho',
                 'marceline_11_EvilLaugh'
            ],

			'ringtones': [
				{'ringtones_intro': ['ringtones_intro1', 'ringtones_intro2']},
				'checkplease',
				'dramabomb',
				'partystarted',
				'heygirl',
				'punchabuns'
			],

			'wallpaper': [
				{'wallpaper_intro': ['wallpaper_intro1', 'wallpaper_intro2', 'wallpaper_intro3', 'wallpaper_intro4']}
			]
		},

		init: function () {
			var k;

			// Assign name property to clip objects
			for (k in this.clips) {
				this.clips[k].name = k;
			}
		},

		preload: function (name, callback, progress) {
			if (callback) {
				callback();
			}
		},

		unload: function (name, callback) {
			if (callback) {
				callback();
			}
		},

		preloadSet: function (setName, callback, progress) {
			if (callback) {
				setTimeout(callback, this.sets[setName].length * 25);
			}
		},

		unloadSet: function (setName, callback) {
			if (callback) {
				setTimeout(callback, this.sets[setName].length * 5);
			}
		},

		play: function (name) {
			// console.log('PLAY ' + name);
		},

		loop: function (name) {
			// console.log('LOOP ' + name);
		},

		stop: function (name) {
			// console.log('STOP ' + name);
		}
	};

	if (window.LowLatencyAudio) {

		$.extend(BMO.audio, {
			// NOTE: this preloading is sequential/serial rather than parallel which will be slower but hopefully more stable.
			/* Web build: preload in parallel (concurrency 6) instead of the
			   original one-clip-every-25ms serial walk — over HTTP the serial
			   version blocked Music/Soundboard for many seconds. Same set /
			   random-alias / progress / callback semantics. */
			preloadSet: function (setName, callback, progress) {
				/* v14: no pacote texto, entrar num módulo baixa os
				   chunks dele (imagens/CSS inclusive) em segundo
				   plano; a abertura só carrega o core. No lite/
				   Space não existe BeemoEnsureGroup e nada muda. */
				if (window.BeemoEnsureGroup) {
					window.BeemoEnsureGroup(setName);
				}
				var self = this,
					set = this.sets[setName],
					names = [],
					i, k, clipname, clipAlias, randomClips;

				if (!set || set.length == 0) {
					if (!set) {
						console.log("UNKNOWN SET: " + setName);
					}
					if (progress) { progress(1.0); }
					if (callback) { callback(); }
					return;
				}

				for (i = 0; i < set.length; i++) {
					clipname = set[i];
					if (typeof clipname == 'object') {
						for (k in clipname) {
							randomClips = clipname[k];
							clipAlias = k;
							break;
						}
						clipname = randomClips[Math.floor(Math.random() * randomClips.length)];
						set[i]._loadedClipName = clipname;
						self.clips[clipAlias] = clipname;
					}
					names.push(clipname);
				}

				/* Prioridade: fala de intro e cliques de UI carregam
				   primeiro — são o primeiro som do módulo; o resto
				   (notas, efeitos) vem depois, sem mudar o conjunto. */
				names.sort(function (a, b) {
					var rank = function (n) {
						if (/^ui(select|confirm|cancel)$/.test(n)) { return 0; }
						if (/(^|_)intro/.test(n)) { return 1; }
						return 2;
					};
					return rank(a) - rank(b);
				});

				var done = 0, next = 0, finished = false;
				/* v13: geração por set — sair do módulo (unloadSet)
				   cancela os preloads que ainda nem lançaram, em vez
				   de continuarem competindo com a tela seguinte. */
				var gen = (this._preloadGen = this._preloadGen || {});
				gen[setName] = (gen[setName] || 0) + 1;
				var myGen = gen[setName];
				var selfRef = this;
				var finishOne = function () {
					done++;
					if (progress) { progress(done / names.length); }
					if (done >= names.length) {
						if (!finished) {
							finished = true;
							if (callback) { callback(); }
						}
					} else {
						launch();
					}
				};
				var launch = function () {
					if (next >= names.length) { return; }
					if (gen[setName] !== myGen) { return; } /* saiu do módulo */
					self.preload(names[next++], finishOne);
				};
				/* v13: 3 por vez (era 6) — preload em massa de
				   <audio> no iPhone é o que travava menu/botões. */
				for (i = 0; i < Math.min(3, names.length); i++) {
					launch();
				}
				/* Watchdog: callers hold BMO.blockAll(true) until this
				   callback (Music faceplate, boot, ...). One clip whose
				   fetch/decode never settles must not trap the user
				   behind that overlay -- proceed with whatever loaded;
				   late clips still mark themselves loaded when done. */
				setTimeout(function () {
					if (!finished) {
						finished = true;
						console.log('preloadSet watchdog: ' + setName +
							' proceeded with ' + done + '/' + names.length + ' clips');
						if (progress) { progress(1.0); }
						if (callback) { callback(); }
					}
				}, 10000);
			}, // preloadSet()

			unloadSet: function (setName, callback) {
				if (this._preloadGen) {
					this._preloadGen[setName] =
						(this._preloadGen[setName] || 0) + 1;
				}
				var self = this,
					set = this.sets[setName],
					names = [],
					i, clipname;

				if (!set || set.length == 0) {
					if (callback) { callback(); }
					return;
				}
				for (i = 0; i < set.length; i++) {
					clipname = set[i];
					if (typeof clipname == 'object') {
						if (!clipname._loadedClipName) { continue; }
						clipname = clipname._loadedClipName;
						set[i]._loadedClipName = null;
					}
					names.push(clipname);
				}
				if (!names.length) {
					if (callback) { callback(); }
					return;
				}
				var done = 0;
				names.forEach(function (name) {
					self.unload(name, function () {
						done++;
						if (done >= names.length && callback) { callback(); }
					});
				});
			}, // unloadSet()

			// The name must match clip.name because of both how the JS code for this object was written and ALSO BECAUSE LowLatencyAudio's preload methods don't seem to support redefining a name to point to a different audio file path.
			preload: function (name, callback) {
				var clip = this.clips[name],
					load = function () {
						// We have to load clips that can be interrupted and stopped differently than other clips
						if (clip.fx) {
							// These FX style clips aren't working correctly anymore after the CoreAudio mixing changes
							LowLatencyAudio.preloadFX(name, clip.path, onload, onfail);

						} else {
							LowLatencyAudio.preloadAudio(name, clip.path, clip.voices || 1, onload, onfail);
						}
					},
					onload = function () {
						clip.loaded = true;

						if (callback) {
							callback();
						}
					},
					onfail = function () {
						console.log('Clip preload FAIL: ' + name);

						clip.loaded = false;

						if (callback) {
							callback();
						}
					};

				if (!clip) {
					console.log('UNKNOWN CLIP: ' + name);

					if (callback) {
						callback();
					}
					return;
				}

				load();
			}, // preload()

			unload: function (name, callback) {
				var clip = this.clips[name],
					onunload = function () {
						clip.loaded = false;

						if (callback) {
							callback();
						}
					};

				if (!clip) {
					if (callback) {
						callback();
					}

					return;
				}
				/* Mesmo sem loaded: cancela play em fila no shim. */
				clip._queuedPlay = false;
				clip._queuedLoop = false;
				clip._playToken = (clip._playToken || 0) + 1;

				LowLatencyAudio.unload(name, onunload, function () {
					console.log('Clip unload FAIL: ' + name);

					onunload();
				});
			}, // unload()

			play: function (name) {
				var clip = this.clips[name],
					self = this;

				// Follow alias
				if (typeof clip == 'string') {
					clip = this.clips[clip];

					if (clip) {
						name = clip.name;
					}
				}

				if (!clip) {
					return;
				}

				var doPlay = function () {
					if (!clip.fx && clip.group && self.lastPlayedByGroup[clip.group] && self.clips[self.lastPlayedByGroup[clip.group]].group == clip.group) {
						LowLatencyAudio.stop(self.lastPlayedByGroup[clip.group]);
					}

					// Short clips that might get played while they are already playing sound better if they are stopped before the duplicate play call (for example, the notes and drums in Music)
					if (clip.prestop) {
						LowLatencyAudio.stop(name);
					}

					LowLatencyAudio.play(name);
					self.lastPlayed = name;

					if (clip.group) {
						self.lastPlayedByGroup[clip.group] = name;
					}
				};

				if (clip.loaded) {
					doPlay();
					return;
				}

				/* v12: nota/bateria do Music (prestop) toca SOB DEMANDA
				   no toque, mesmo sem preload terminado: o preload é
				   disparado só pra criar o elemento e o play vai na
				   hora, dentro do gesto (o shim espera o pool existir
				   e retenta play rejeitado). Antes a nota era
				   descartada em silêncio se o preload das 57 notas
				   ainda não tinha chegado nela -- instrumento mudo
				   no primeiro toque, principalmente no iPhone, onde
				   preload de <audio> não garante loadeddata. */
				if (clip.prestop) {
					this.preload(name);
					doPlay();
					return;
				}
				/* Não carregou ainda (preload lento/watchdog do módulo):
				   fala e clique de UI NUNCA são descartados — entram em
				   fila, o preload é disparado e o play acontece quando
				   carregar (o shim ainda retenta play rejeitado). Se a
				   voz trocar no meio, a fala velha é cancelada. Efeito/
				   reação mantém o comportamento original (dispara
				   o preload pra próxima vez, sem tocar atrasado). */
				var voice = window.BeemoWeb && BeemoWeb.voice;
				var reliable = voice ? voice.isReliablePath(clip.path) : false;
				if (!reliable) {
					this.preload(name);
					return;
				}
				if (clip._queuedPlay) {
					return;
				}
				clip._queuedPlay = true;
				var generation = voice ? voice.generation : 0;
				var token = clip._playToken = (clip._playToken || 0) + 1;
				this.preload(name, function () {
					if (clip._playToken !== token) {
						return; /* stop/unload cancelou a fila */
					}
					clip._queuedPlay = false;
					if (voice && voice.generation !== generation) {
						return;
					}
					doPlay();
				});
			}, // play()

			loop: function (name) {
				var clip = this.clips[name],
					self = this;

				// Follow alias
				if (typeof clip == 'string') {
					clip = this.clips[clip];

					if (clip) {
						name = clip.name;
					}
				}

				if (!clip || clip.fx) {
					return;
				}

				if (clip.loaded) {
					LowLatencyAudio.loop(name);
					return;
				}
				/* v12: loop (soundbank/rhythm do Music, Kompy) também
				   sob demanda no toque, sem esperar o preload
				   terminar: cria o elemento e pede o loop na hora;
				   o shim segura o pedido até o pool existir e o
				   stop() cancela esse pedido pendente. Antes o loop
				   só começava no callback do preload, que no iPhone
				   podia demorar o timeout inteiro do loadClip. */
				this.preload(name);
				LowLatencyAudio.loop(name);
			}, // loop()

			stop: function (name) {
				var clip = this.clips[name];

				// Follow alias
				if (typeof clip == 'string') {
					clip = this.clips[clip];

					if (clip) {
						name = clip.name;
					}
				}

				if (!clip || clip.fx) {
					return;
				}

				/* Mesmo sem loaded: cancela play/loop em fila. */
				clip._queuedPlay = false;
				clip._queuedLoop = false;
				clip._playToken = (clip._playToken || 0) + 1;
				LowLatencyAudio.stop(name);
			} // stop()
		});

	}

}());
