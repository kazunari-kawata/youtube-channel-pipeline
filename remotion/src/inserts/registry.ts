/**
 * イメージ映像の場面の名前 → 部品。台本（narration.json）の visual.scene はここの名前で書く。
 * pipeline/shotlist.py はこのファイルを見て「作る／あり」を判定する。
 */
import React from "react";
import { InsertBusStop, InsertNightWalk, InsertWindow, SceneProps } from "./Inserts";
import { InsertCourthouse, InsertOhioRoad, InsertPoliceCar, InsertPrisonFence } from "./Scenes2";
import { InsertPrisonFloor } from "./ScenesPrison";
import { InsertApartments, InsertArrest } from "./ScenesArrest";
import { InsertCourtHall, InsertPhone, InsertTvRoom, InsertWindows2022 } from "./ScenesDahmer2";
import { InsertAirportWait003, InsertAirportWalk003, InsertCabinSeat003, InsertFbiLab003, InsertFieldOffice003 } from "./Scenes003a";
import { InsertIslandBoat006, InsertIslandFar006 } from "./Scenes006a";
import { InsertCellEvening006, InsertCellFront006, InsertCellhouse006, InsertCellVent006, InsertFigures006, InsertPipeCorridor006, InsertTierCount006 } from "./Scenes006c";
import { InsertSfOffice006 } from "./Scenes006d";
import { InsertAngelSearch006, InsertBayNight006, InsertBeachDay006, InsertPatrolBoat006, InsertShoreNight006, InsertSwimRescue006 } from "./Scenes006b";
import { InsertAspenCourt004, InsertSlcHall004, InsertCampaign004, InsertCampus004, InsertCarSeat004, InsertCollegeStreet004, InsertCourtroom004, InsertCourtroomFed004, InsertFigures004, InsertHospital004, InsertHotline004, InsertInterview004, InsertLakePark004, InsertMall004, InsertWinterJail004 } from "./Scenes004";
import { InsertFenwayNight009, InsertFigures009, InsertMuseumSide009 } from "./Scenes009";
import { InsertBasementHall009, InsertCaseRoom009, InsertDutchRoom009, InsertGuardDesk009, InsertLetterDesk009, InsertMuseumHall009 } from "./Scenes009b";
import { InsertFigures011 } from "./People011";
import { InsertBarInside011, InsertConstruction011, InsertGatewayEscalator011, InsertGatewayLobby011, InsertGatewayModel011 } from "./Scenes011a";
import { InsertAirport011, InsertColumbusDay011, InsertDetectiveDesk011, InsertHighStreet011, InsertPhone011 } from "./Scenes011b";
import { InsertFigures010 } from "./People010";
import { InsertDnaLab010, InsertInterviewRoom010, InsertPrepaidPhone010, InsertSketchDesk010 } from "./Scenes010a";
import { InsertReddingHills010, InsertReddingRoadside010, InsertReddingTown010, InsertSheriffOffice010 } from "./Scenes010b";
import { InsertCostaStreet010, InsertI5Dawn010, InsertI5Truck010, InsertRentalCar010 } from "./Scenes010c";
import { InsertAmbulance016, InsertCostaWindow010d, InsertHome016, InsertStoryCloset010, InsertVideoWall010 } from "./Scenes010d";
import { InsertFigures013 } from "./People013";
import { InsertLoomisLot013, InsertVault013 } from "./Scenes013a";
import { InsertBank013, InsertCaseBoxes013, InsertFbiOffice013, InsertLoomisOffice013, InsertVaultDiagram013 } from "./Scenes013b";
import { InsertBusNight013, InsertHome013, InsertTrailer013, InsertVanWoods013, InsertWarehouse013 } from "./Scenes013c";
import { InsertAirport013, InsertCancun013, InsertCourtroom013, InsertMorningStreet013, InsertStoneHouse013 } from "./Scenes013d";
import { InsertColoradoHouse013, InsertInsurerOffice013, InsertStorage013, InsertTownHouse013 } from "./Scenes013e";
import { InsertFigures014 } from "./People014";
import { InsertDepotDock014, InsertDepotLot014, InsertDunbarDepot014, InsertLaIndustrial014 } from "./Scenes014a";
import { InsertDepotGarage014, InsertDepotInside014 } from "./Scenes014b";
import { InsertPartyHouse014, InsertTruckLot014 } from "./Scenes014c";
import { InsertCashBands014, InsertTruckCounter014 } from "./Scenes014d";
import { InsertKeysPapers014, InsertOfficeTower014, InsertSuburbHouse014, InsertVegasNight014 } from "./Scenes014e";
import { InsertCaseFiles03014, InsertFbiLab97014, InsertFbiOfficeLa014, InsertLawOffice97014 } from "./Scenes014f";
import { InsertArrestStreet00014, InsertCourtExt01014, InsertCourtroomLa01014 } from "./Scenes014g";
import { InsertFigures015 } from "./People015";
import { InsertCellDawn015, InsertCellDay015, InsertCellNight015 } from "./Scenes015a";
import { InsertCatwalk015 } from "./Scenes015b";
import { InsertHonorBlock015 } from "./Scenes015c";
import { InsertBrickWall015, InsertTunnel015, InsertWallBase015 } from "./Scenes015d";
import { InsertDoccsHq015, InsertIndustryOffice015, InsertNightDesk015, InsertReportDesk015, InsertSecurityOffice015 } from "./Scenes015e";
import { InsertPowerPlant015, InsertTower015, InsertVillageNight015, InsertWallDusk015, InsertYard015 } from "./Scenes015f";
import { InsertBorderField015, InsertCabin015, InsertCheckpoint015, InsertForest015, InsertHospitalExt015, InsertStatePolice015, InsertTreeStand015 } from "./Scenes015g";
import { InsertEscortWalk015, InsertFrontGate015, InsertStaffLot015, InsertStoreTools015, InsertTailorShop015 } from "./Scenes015h";
import { InsertCourtExt15, InsertCourtroom15, InsertEscapeDiagram015, InsertSteamPipe015 } from "./Scenes015i";
import { InsertExitDiagram003, InsertForestFloor003, InsertPlaneClouds003, InsertRainForest003, InsertRainWindow003, InsertRiverBank003 } from "./Scenes003b";

export const INSERT_SCENES: Record<string, React.FC<SceneProps>> = {
  night_walk: InsertNightWalk,
  window: InsertWindow,
  bus_stop: InsertBusStop,
  ohio_road: InsertOhioRoad,
  courthouse: InsertCourthouse,
  police_car: InsertPoliceCar,
  prison_fence: InsertPrisonFence,
  prison_floor: InsertPrisonFloor,
  arrest: InsertArrest,
  apartments: InsertApartments,
  tv_room: InsertTvRoom,
  windows_2022: InsertWindows2022,
  phone: InsertPhone,
  court_hall: InsertCourtHall,
  // 003 D.B.クーパー（1971年）
  airport_walk: InsertAirportWalk003,
  airport_wait: InsertAirportWait003,
  cabin_seat: InsertCabinSeat003,
  field_office: InsertFieldOffice003,
  fbi_lab: InsertFbiLab003,
  plane_clouds: InsertPlaneClouds003,
  rain_window: InsertRainWindow003,
  rain_forest: InsertRainForest003,
  forest_floor: InsertForestFloor003,
  river_bank: InsertRiverBank003,
  exit_diagram: InsertExitDiagram003,
  // 006 アルカトラズ脱獄（1962年）
  island_far: InsertIslandFar006,
  island_boat: InsertIslandBoat006,
  shore_night: InsertShoreNight006,
  bay_night: InsertBayNight006,
  beach_day: InsertBeachDay006,
  patrol_boat: InsertPatrolBoat006,
  angel_search: InsertAngelSearch006,
  swim_rescue: InsertSwimRescue006, // F-070：泳いだ2人が岸に上がれず船に引き上げられる
  cellhouse: InsertCellhouse006,
  cell_front: InsertCellFront006,
  cell_evening: InsertCellEvening006,
  cell_vent: InsertCellVent006,
  pipe_corridor: InsertPipeCorridor006,
  tier_count: InsertTierCount006,
  sf_office: InsertSfOffice006,
  figures_006: InsertFigures006, // 確認用（看守・兵士・艇の乗員）。台本では使わない
  // 004 テッド・バンディ（1972〜1989年）
  campus: InsertCampus004,
  college_street: InsertCollegeStreet004,
  hotline: InsertHotline004,
  campaign: InsertCampaign004,
  lakepark: InsertLakePark004,
  interview: InsertInterview004,
  hospital: InsertHospital004,
  aspen_court: InsertAspenCourt004,
  slc_hall: InsertSlcHall004,
  carseat: InsertCarSeat004,
  mall: InsertMall004,
  winterjail: InsertWinterJail004,
  courtroom: InsertCourtroom004,
  courtroom_fed: InsertCourtroomFed004,
  figures_004: InsertFigures004, // 確認用（本人の2つの服装）。台本では使わない
  // 009 ガードナー美術館の盗難（1990年）
  museum_side: InsertMuseumSide009,
  fenway_night: InsertFenwayNight009,
  guard_desk: InsertGuardDesk009,
  basement_hall: InsertBasementHall009,
  museum_hall: InsertMuseumHall009,
  dutch_room: InsertDutchRoom009,
  case_room: InsertCaseRoom009,
  letter_desk: InsertLetterDesk009,
  figures_009: InsertFigures009, // 確認用（警官の服装の2人、警備員）。台本では使わない
  // 011 オハイオの医学生の失踪（2006年、コロンバス）
  figures_011: InsertFigures011, // 確認用（本人の2案、ほかの客）。台本では使わない
  gateway_model: InsertGatewayModel011,
  gateway_escalator: InsertGatewayEscalator011,
  gateway_lobby: InsertGatewayLobby011,
  bar_inside: InsertBarInside011,
  construction_zone: InsertConstruction011,
  high_street: InsertHighStreet011,
  columbus_day: InsertColumbusDay011,
  phone_2006: InsertPhone011,
  airport_2006: InsertAirport011,
  detective_desk: InsertDetectiveDesk011,
  // 010 偽装誘拐（2016年、カリフォルニア州レディング）
  figures_010: InsertFigures010, // 確認用（本人の2つの服装）。台本では使わない
  interview_room: InsertInterviewRoom010,
  sheriff_office: InsertSheriffOffice010,
  sketch_desk: InsertSketchDesk010,
  dna_lab: InsertDnaLab010,
  prepaid_phone: InsertPrepaidPhone010,
  redding_hills: InsertReddingHills010,
  redding_roadside: InsertReddingRoadside010,
  redding_town: InsertReddingTown010,
  i5_dawn: InsertI5Dawn010,
  i5_truck: InsertI5Truck010,
  costa_street: InsertCostaStreet010,
  costa_window: InsertCostaWindow010d, // d は Scenes010d（板でふさいだ窓）、ほかは Scenes010c
  rental_car: InsertRentalCar010,
  home_2016: InsertHome016,
  ambulance_2016: InsertAmbulance016,
  story_closet: InsertStoryCloset010,
  video_wall: InsertVideoWall010,
  // 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）
  figures_013: InsertFigures013, // 確認用（ガントの2案、ほかの人物）。台本では使わない
  loomis_lot: InsertLoomisLot013,
  vault_97: InsertVault013,
  loomis_office: InsertLoomisOffice013,
  vault_diagram: InsertVaultDiagram013,
  fbi_office_97: InsertFbiOffice013,
  bank_97: InsertBank013,
  case_boxes: InsertCaseBoxes013,
  home_97: InsertHome013,
  trailer_97: InsertTrailer013,
  warehouse_97: InsertWarehouse013,
  airport_closed_97: InsertAirport013, // a は Scenes013c、b（メキシコの夜の駐機場）は Scenes013d
  bus_night_97: InsertBusNight013,
  van_woods: InsertVanWoods013,
  stone_house: InsertStoneHouse013,
  cancun_97: InsertCancun013,
  morning_street_98: InsertMorningStreet013,
  courtroom_99: InsertCourtroom013,
  // 2026-12-03（F-124）：貸し倉庫の130万ドル（第4章・第7章）
  storage_97: InsertStorage013,
  colorado_house: InsertColoradoHouse013,
  insurer_office_00: InsertInsurerOffice013,
  town_house_00: InsertTownHouse013,
  // 014 ダンバーの基地の強盗（1997年、ロサンゼルス）
  figures_014: InsertFigures014, // 確認用（ペースの2案、ほかの人物）。台本では使わない
  dunbar_depot: InsertDunbarDepot014,
  depot_lot: InsertDepotLot014,
  depot_dock: InsertDepotDock014,
  depot_inside: InsertDepotInside014,
  depot_garage: InsertDepotGarage014,
  la_industrial: InsertLaIndustrial014,
  party_house_97: InsertPartyHouse014,
  truck_lot_97: InsertTruckLot014,
  truck_counter_97: InsertTruckCounter014,
  cash_bands: InsertCashBands014,
  suburb_house_97: InsertSuburbHouse014,
  keys_papers: InsertKeysPapers014,
  office_tower_97: InsertOfficeTower014,
  vegas_night_97: InsertVegasNight014,
  fbi_office_la: InsertFbiOfficeLa014,
  fbi_lab_97: InsertFbiLab97014,
  law_office_97: InsertLawOffice97014,
  case_files_03: InsertCaseFiles03014,
  arrest_street_00: InsertArrestStreet00014,
  courtroom_la01: InsertCourtroomLa01014,
  court_ext_01: InsertCourtExt01014,
  // 015 ダネモラ刑務所の脱獄（2015年、ニューヨーク州）
  figures_015: InsertFigures015, // 確認用（ミッチェルの2案、看守の2案、ほかの人物）。台本では使わない
  cell_night: InsertCellNight015,
  cell_dawn: InsertCellDawn015,
  cell_day: InsertCellDay015,
  catwalk: InsertCatwalk015,
  honor_block: InsertHonorBlock015,
  tunnel: InsertTunnel015,
  brick_wall: InsertBrickWall015,
  wall_base: InsertWallBase015,
  night_desk: InsertNightDesk015,
  security_office: InsertSecurityOffice015,
  industry_office: InsertIndustryOffice015,
  report_desk: InsertReportDesk015,
  doccs_hq: InsertDoccsHq015,
  wall_dusk: InsertWallDusk015,
  tower: InsertTower015,
  yard: InsertYard015,
  power_plant: InsertPowerPlant015,
  village_night: InsertVillageNight015,
  forest: InsertForest015,
  cabin: InsertCabin015,
  tree_stand: InsertTreeStand015,
  border_field: InsertBorderField015,
  checkpoint: InsertCheckpoint015,
  state_police: InsertStatePolice015,
  hospital_ext: InsertHospitalExt015,
  tailor_shop: InsertTailorShop015,
  escort_walk: InsertEscortWalk015,
  front_gate: InsertFrontGate015,
  staff_lot: InsertStaffLot015,
  store_tools: InsertStoreTools015,
  escape_diagram: InsertEscapeDiagram015,
  steam_pipe: InsertSteamPipe015,
  court_ext_15: InsertCourtExt15,
  courtroom_15: InsertCourtroom15,
};
