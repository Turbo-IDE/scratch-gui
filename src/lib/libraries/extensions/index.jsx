import React from 'react';
import {FormattedMessage} from 'react-intl';

import musicIconURL from './music/music.png';
import musicInsetIconURL from './music/music-small.svg';

import penIconURL from './pen/pen.png';
import penInsetIconURL from './pen/pen-small.svg';

import videoSensingIconURL from './videoSensing/video-sensing.png';
import videoSensingInsetIconURL from './videoSensing/video-sensing-small.svg';

import faceSensingIconURL from './faceSensing/face-sensing.svg';
import faceSensingInsetIconURL from './faceSensing/face-sensing-small.svg';

import text2speechIconURL from './text2speech/text2speech.png';
import text2speechInsetIconURL from './text2speech/text2speech-small.svg';

import translateIconURL from './translate/translate.png';
import translateInsetIconURL from './translate/translate-small.png';

import makeymakeyIconURL from './makeymakey/makeymakey.png';
import makeymakeyInsetIconURL from './makeymakey/makeymakey-small.svg';

import microbitIconURL from './microbit/microbit.png';
import microbitInsetIconURL from './microbit/microbit-small.svg';
import microbitConnectionIconURL from './microbit/microbit-illustration.svg';
import microbitConnectionSmallIconURL from './microbit/microbit-small.svg';

import ev3IconURL from './ev3/ev3.png';
import ev3InsetIconURL from './ev3/ev3-small.svg';
import ev3ConnectionIconURL from './ev3/ev3-hub-illustration.svg';
import ev3ConnectionSmallIconURL from './ev3/ev3-small.svg';

import wedo2IconURL from './wedo2/wedo.png'; // TODO: Rename file names to match variable/prop names?
import wedo2InsetIconURL from './wedo2/wedo-small.svg';
import wedo2ConnectionIconURL from './wedo2/wedo-illustration.svg';
import wedo2ConnectionSmallIconURL from './wedo2/wedo-small.svg';
import wedo2ConnectionTipIconURL from './wedo2/wedo-button-illustration.svg';

import boostIconURL from './boost/boost.png';
import boostInsetIconURL from './boost/boost-small.svg';
import boostConnectionIconURL from './boost/boost-illustration.svg';
import boostConnectionSmallIconURL from './boost/boost-small.svg';
import boostConnectionTipIconURL from './boost/boost-button-illustration.svg';

import gdxforIconURL from './gdxfor/gdxfor.png';
import gdxforInsetIconURL from './gdxfor/gdxfor-small.svg';
import gdxforConnectionIconURL from './gdxfor/gdxfor-illustration.svg';
import gdxforConnectionSmallIconURL from './gdxfor/gdxfor-small.svg';

import twIcon from './tw/tw.svg';
import penguinmodIcon from './penguinmod/penguinmod.svg';
import pmInlineBlocksIcon from './penguinmod/extensions/inlineblocks.png';
import jgEasySaveIcon from './penguinmod/extensions/placeholder.png';
import jgStorageIcon from './penguinmod/extensions/storage.png';
import jgWebsiteRequestsIcon from './penguinmod/extensions/websiteRequests.png';
import jgScriptsIcon from './penguinmod/extensions/scripts.svg';
import jgJavascriptIcon from './penguinmod/extensions/javascript.png';
import jgInterfacesIcon from './penguinmod/extensions/interfaces2.png';
import theshovelColorPickerIcon from './penguinmod/orgtw/ColorPicker.svg';
import theshovelCustomStylesIcon from './penguinmod/orgtw/CustomStyles.svg';
import gsaCanvasIcon from './penguinmod/extensions/CanvasExtensionMenu.png';
import jgRuntimeIcon from './penguinmod/extensions/runtime.svg';
import JgPermissionBlocksIcon from './penguinmod/extensions/permissions.png';
import jgTimersIcon from './penguinmod/extensions/multipletimers.png';
import jgPackagerApplicationsIcon from './penguinmod/extensions/packagedApplications.png';
import jgTailgatingIcon from './penguinmod/extensions/tailgating.png';
import jgPathfindingIcon from './penguinmod/extensions/pathfinding.png';
import jwVectorIcon from './penguinmod/extensions/jwVector.svg';
import jwArrayIcon from './penguinmod/extensions/jwArray.svg';
import jwTargetsIcon from './penguinmod/extensions/jwTargets.svg';
import jwLambdaIcon from './penguinmod/extensions/jwLambda.svg';
import jwNumIcon from './penguinmod/extensions/jwNum.svg';
import jwScopeIcon from './penguinmod/extensions/jwScope.svg';
import jwXMLIcon from './penguinmod/extensions/jwXML.svg';
import jwPointerIcon from './penguinmod/extensions/jwPointer.svg';
import jwIntIcon from './penguinmod/extensions/jwInt.svg';
import gsaTempVarsIcon from './penguinmod/extensions/tempvariables.svg';
import theshovelLzStringIcon from './penguinmod/orgtw/lz-compress2.svg';
import jgScratchAuthenticateIcon from './penguinmod/extensions/scratchauth2.svg';
import pmCameraIcon from './penguinmod/extensions/pmcamera_thumbnail.png';
import jwProtoIcon from './penguinmod/extensions/proto.svg';
import jwXmlIcon from './penguinmod/extensions/xml.png';
import jwKylomaskIcon from './penguinmod/extensions/jwKylomask.svg';
import jwStructsIcon from './penguinmod/extensions/ooplogo.png';
import sharkpoolPrintingIcon from './penguinmod/extensions/printing.svg';
import silvxrcatOddMessagesIcon from './penguinmod/extensions/oddmessages.svg';
import iygPerlinNoiseIcon from './penguinmod/extensions/perlinnoisebanner.png';
import lilyTempVars2Icon from './penguinmod/orgtw/TempVariables2.svg';
import jg3dVrIcon from './penguinmod/extensions/3dVr.png';
import jgVrIcon from './penguinmod/extensions/vr_extension.png';
import pmMotionExpansionIcon from './penguinmod/extensions/motion_expanded.png';
import pmOperatorsExpansionIcon from './penguinmod/extensions/operators_expanded.png';
import pmSensingExpansionIcon from './penguinmod/extensions/sensing_expanded.png';
import pmControlsExpansionIcon from './penguinmod/extensions/controls_expanded.png';
import pmEventsExpansionIcon from './penguinmod/extensions/events_expanded.png';
import twFilesIcon from './penguinmod/extensions/files.svg';
import jgFilesIcon from './penguinmod/extensions/files_old.png';
import jgIframeIcon from './penguinmod/extensions/iframe.png';
import jgJSONIcon from './penguinmod/extensions/json.png';
import jgAnimationIcon from './penguinmod/extensions/animation.png';
import theshovelCanvasEffectsIcon from './penguinmod/extensions/canvas_effects.svg';
import xelttalivClippingBlendingIcon from './penguinmod/extensions/clippingblending.svg';
import jgPrismIcon from './penguinmod/extensions/prism.png';
import jgDebuggingIcon from './penguinmod/extensions/debugging.svg';
import jgExtendedAudioIcon from './penguinmod/extensions/extendedaudio.png';
import jgClonesIcon from './penguinmod/extensions/clonemanager.png';
import jg3dIcon from './penguinmod/extensions/3d.png';
import jwUniteIcon from './penguinmod/extensions/Unite.png';
import jwColorIcon from './penguinmod/extensions/colorutil.svg';
import gamepadExtensionIcon from './penguinmod/extensions/gamepad.svg';
import scratchLabAnimatedTextIcon from './penguinmod/extensions/advancedtext.png';
import patchingIcon from './patching/patching.png';
import customExtensionIcon from './custom/custom.svg';
import galleryIcon from './gallery/gallery.svg';
import turboshareCloudDBIcon from '../../../../TurboWS/Extensions/Banner/CloudDB.png';
import turboshareWOWEconomyIcon from '../../../../TurboWS/Extensions/Banner/WOWEconomy.png';
import turboshareEmbedWindowsIcon from '../../../../TurboWS/Extensions/Banner/EmbedWindows.png';
import turboforgeBannerIcon from '../../../../TurboWS/Extensions/Banner/TurboForge.png';
import beabeaBannerIcon from '../../../../TurboWS/Extensions/Banner/BeaBeaCodingAgent.png';
import gandiPhysicsIconURL from './gandiPhysics/gandiPhysics.svg';
import gandiPhysicsInsetIconURL from './gandiPhysics/gandiPhysics-small.svg';
import gandiParticlesIconURL from './gandiParticles/gandiParticles.svg';
import gandiParticlesInsetIconURL from './gandiParticles/gandiParticles-small.svg';
import gandiLightingIconURL from './gandiLighting/gandiLighting.svg';
import gandiLightingInsetIconURL from './gandiLighting/gandiLighting-small.svg';
import gandiKameraIconURL from './gandiKamera/gandiKamera.svg';
import {APP_NAME} from '../../constants/brand';

export default [
    {
        name: (
            <FormattedMessage
                defaultMessage="{APP_NAME} Blocks"
                description="Name of the strange 'TurboWarp Blocks' extension"
                id="tw.twExtension.name"
                values={{
                    APP_NAME
                }}
            />
        ),
        extensionId: 'tw',
        iconURL: twIcon,
        description: (
            <FormattedMessage
                defaultMessage="Weird new blocks."
                description="Description of the strange 'TurboWarp Blocks' extension"
                id="tw.twExtension.description"
            />
        ),
        incompatibleWithScratch: true,
        tags: ['tw'],
        featured: true
    },
    {
        name: 'Patching',
        extensionId: 'patching',
        iconURL: patchingIcon,
        description: 'Inject JavaScript into compiled projects.',
        incompatibleWithScratch: true,
        tags: ['mistium'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Custom Extension"
                description="Name of library item to load a custom extension from a remote source"
                id="tw.customExtension.name"
            />
        ),
        extensionId: 'custom_extension',
        iconURL: customExtensionIcon,
        description: (
            <FormattedMessage
                defaultMessage="Load custom extensions from URLs, files, or JavaScript source code."
                description="Description of library item to load a custom extension from a custom source"
                id="tw.customExtension.description"
            />
        ),
        tags: ['tw'],
        featured: true
        // Not marked as incompatible with Scratch so that clicking on it doesn't show a prompt
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Music"
                description="Name for the 'Music' extension"
                id="gui.extension.music.name"
            />
        ),
        extensionId: 'music',
        iconURL: musicIconURL,
        insetIconURL: musicInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Play instruments and drums."
                description="Description for the 'Music' extension"
                id="gui.extension.music.description"
            />
        ),
        tags: ['scratch'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Pen"
                description="Name for the 'Pen' extension"
                id="gui.extension.pen.name"
            />
        ),
        extensionId: 'pen',
        iconURL: penIconURL,
        insetIconURL: penInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Draw with your sprites."
                description="Description for the 'Pen' extension"
                id="gui.extension.pen.description"
            />
        ),
        tags: ['scratch'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Video Sensing"
                description="Name for the 'Video Sensing' extension"
                id="gui.extension.videosensing.name"
            />
        ),
        extensionId: 'videoSensing',
        iconURL: videoSensingIconURL,
        insetIconURL: videoSensingInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Sense motion with the camera."
                description="Description for the 'Video Sensing' extension"
                id="gui.extension.videosensing.description"
            />
        ),
        tags: ['scratch'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Face Sensing"
                description="Name for the 'Face Sensing' extension"
                id="tw.extension.faceSensing.name"
            />
        ),
        extensionId: 'faceSensing',
        extensionURL: 'https://extensions.turbowarp.org/lab/face-sensing.js',
        iconURL: faceSensingIconURL,
        insetIconURL: faceSensingInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Sense faces with the camera."
                description="Description for the 'Face Sensing' extension"
                id="tw.extension.faceSensing.description"
            />
        ),
        tags: ['scratch'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Text to Speech"
                description="Name for the Text to Speech extension"
                id="gui.extension.text2speech.name"
            />
        ),
        extensionId: 'text2speech',
        collaborator: 'Amazon Web Services',
        iconURL: text2speechIconURL,
        insetIconURL: text2speechInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Make your projects talk."
                description="Description for the Text to speech extension"
                id="gui.extension.text2speech.description"
            />
        ),
        tags: ['scratch'],
        featured: true,
        internetConnectionRequired: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Translate"
                description="Name for the Translate extension"
                id="gui.extension.translate.name"
            />
        ),
        extensionId: 'translate',
        collaborator: 'Google',
        iconURL: translateIconURL,
        insetIconURL: translateInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Translate text into many languages."
                description="Description for the Translate extension"
                id="gui.extension.translate.description"
            />
        ),
        tags: ['scratch'],
        featured: true,
        internetConnectionRequired: true
    },
    {
        name: 'Makey Makey',
        extensionId: 'makeymakey',
        collaborator: 'JoyLabz',
        iconURL: makeymakeyIconURL,
        insetIconURL: makeymakeyInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Make anything into a key."
                description="Description for the 'Makey Makey' extension"
                id="gui.extension.makeymakey.description"
            />
        ),
        tags: ['scratch'],
        featured: true
    },
    {
        name: 'micro:bit',
        extensionId: 'microbit',
        collaborator: 'micro:bit',
        iconURL: microbitIconURL,
        insetIconURL: microbitInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Connect your projects with the world."
                description="Description for the 'micro:bit' extension"
                id="gui.extension.microbit.description"
            />
        ),
        tags: ['scratch'],
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: false,
        connectionIconURL: microbitConnectionIconURL,
        connectionSmallIconURL: microbitConnectionSmallIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting"
                description="Message to help people connect to their micro:bit."
                id="gui.extension.microbit.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/microbit'
    },
    {
        name: 'LEGO MINDSTORMS EV3',
        extensionId: 'ev3',
        collaborator: 'LEGO',
        iconURL: ev3IconURL,
        insetIconURL: ev3InsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Build interactive robots and more."
                description="Description for the 'LEGO MINDSTORMS EV3' extension"
                id="gui.extension.ev3.description"
            />
        ),
        tags: ['scratch'],
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: false,
        connectionIconURL: ev3ConnectionIconURL,
        connectionSmallIconURL: ev3ConnectionSmallIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting. Make sure the pin on your EV3 is set to 1234."
                description="Message to help people connect to their EV3. Must note the PIN should be 1234."
                id="gui.extension.ev3.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/ev3'
    },
    {
        name: 'LEGO BOOST',
        extensionId: 'boost',
        collaborator: 'LEGO',
        iconURL: boostIconURL,
        insetIconURL: boostInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Bring robotic creations to life."
                description="Description for the 'LEGO BOOST' extension"
                id="gui.extension.boost.description"
            />
        ),
        tags: ['scratch'],
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: true,
        connectionIconURL: boostConnectionIconURL,
        connectionSmallIconURL: boostConnectionSmallIconURL,
        connectionTipIconURL: boostConnectionTipIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting"
                description="Message to help people connect to their BOOST."
                id="gui.extension.boost.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/boost'
    },
    {
        name: 'LEGO Education WeDo 2.0',
        extensionId: 'wedo2',
        collaborator: 'LEGO',
        iconURL: wedo2IconURL,
        insetIconURL: wedo2InsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Build with motors and sensors."
                description="Description for the 'LEGO WeDo 2.0' extension"
                id="gui.extension.wedo2.description"
            />
        ),
        tags: ['scratch'],
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: true,
        connectionIconURL: wedo2ConnectionIconURL,
        connectionSmallIconURL: wedo2ConnectionSmallIconURL,
        connectionTipIconURL: wedo2ConnectionTipIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting"
                description="Message to help people connect to their WeDo."
                id="gui.extension.wedo2.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/wedo'
    },
    {
        name: 'Go Direct Force & Acceleration',
        extensionId: 'gdxfor',
        collaborator: 'Vernier',
        iconURL: gdxforIconURL,
        insetIconURL: gdxforInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Sense push, pull, motion, and spin."
                description="Description for the Vernier Go Direct Force and Acceleration sensor extension"
                id="gui.extension.gdxfor.description"
            />
        ),
        tags: ['scratch'],
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: false,
        connectionIconURL: gdxforConnectionIconURL,
        connectionSmallIconURL: gdxforConnectionSmallIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting"
                description="Message to help people connect to their force and acceleration sensor."
                id="gui.extension.gdxfor.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/vernier'
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="DANV Cloud DB"
                description="Name of the DANV Cloud DB extension"
                id="mw.turboshare.danvCloudDB.name"
            />
        ),
        extensionId: 'danvCloudDB',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/CloudDB.js`,
        iconURL: turboshareCloudDBIcon,
        description: (
            <FormattedMessage
                defaultMessage="Cloud variables and data storage for multi-player games"
                description="Description of the DANV Cloud DB extension"
                id="mw.turboshare.danvCloudDB.description"
            />
        ),
        tags: ['turboshare'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="WOW Economy"
                description="Name of the WOW Economy extension"
                id="mw.turboshare.danvWowEconomy.name"
            />
        ),
        extensionId: 'danvWowEconomy',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/WOWEconomy.js`,
        iconURL: turboshareWOWEconomyIcon,
        description: (
            <FormattedMessage
                defaultMessage="WOW energy currency system integration"
                description="Description of the WOW Economy extension"
                id="mw.turboshare.danvWowEconomy.description"
            />
        ),
        tags: ['turboshare'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Embed Windows v2"
                description="Name of the Embed Windows v2 extension"
                id="mw.turboshare.embedWindowsv2.name"
            />
        ),
        extensionId: 'EmbedWindowsv2',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/EmbedWindows.js`,
        iconURL: turboshareEmbedWindowsIcon,
        description: (
            <FormattedMessage
                defaultMessage="Create fake windows in your project page"
                description="Description of the Embed Windows v2 extension"
                id="mw.turboshare.embedWindowsv2.description"
            />
        ),
        tags: ['turboshare'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="TurboForge Studio"
                description="Name of the TurboForge Studio extension"
                id="mw.turboshare.turboforge.name"
            />
        ),
        extensionId: 'turboforge',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/TurboForge.js`,
        iconURL: turboforgeBannerIcon,
        description: (
            <FormattedMessage
                defaultMessage="Build custom extensions with AI BeaBea"
                description="Description of the TurboForge Studio extension"
                id="mw.turboshare.turboforge.description"
            />
        ),
        tags: ['turboshare'],
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="BeaBea Coding Agent"
                description="Name of the BeaBea Coding Agent extension"
                id="mw.turboshare.beabeaCodingAgent.name"
            />
        ),
        extensionId: 'beabeaCodingAgent',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/BeaBeaCodingAgent/BeaBeaCodingAgent.js`,
        iconURL: beabeaBannerIcon,
        description: (
            <FormattedMessage
                defaultMessage="AI-powered coding agent studio with BeaBea"
                description="Description of the BeaBea Coding Agent extension"
                id="mw.turboshare.beabeaCodingAgent.description"
            />
        ),
        tags: ['turboshare'],
        featured: true
    },
    {
        // Turbo-IDE G3 engine extensions (ported from Turbo-IDE G3 Advanced Studio).
        // Extension IDs and opcodes are kept identical to the G3 originals so .sb3
        // projects interchange between the two editors; see TurboWS/Extensions/gandi-*.js headers.
        name: (
            <FormattedMessage
                defaultMessage="Turbo-IDE Physics"
                description="Name of the Turbo-IDE Physics (G3 engine) extension"
                id="mw.turboshare.gandiPhysics.name"
            />
        ),
        extensionId: 'gandiPhysics',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/gandi-physics.js`,
        collaborator: '白猫, kukemc',
        iconURL: gandiPhysicsIconURL,
        insetIconURL: gandiPhysicsInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Rigid bodies, joints, liquids, soft bodies and ropes. Blocks only in v1."
                description="Description of the Turbo-IDE Physics (G3 engine) extension"
                id="mw.turboshare.gandiPhysics.description"
            />
        ),
        tags: ['turboshare'],
        featured: true,
        incompatibleWithScratch: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Turbo-IDE Particles"
                description="Name of the Turbo-IDE Particles (G3 engine) extension"
                id="mw.turboshare.gandiParticles.name"
            />
        ),
        extensionId: 'gandiParticles',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/gandi-particles.js`,
        collaborator: '白猫, kukemc',
        iconURL: gandiParticlesIconURL,
        insetIconURL: gandiParticlesInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Fire, smoke, weather, explosions and bullets. Blocks only in v1."
                description="Description of the Turbo-IDE Particles (G3 engine) extension"
                id="mw.turboshare.gandiParticles.description"
            />
        ),
        tags: ['turboshare'],
        featured: true,
        incompatibleWithScratch: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Turbo-IDE Lighting"
                description="Name of the Turbo-IDE Lighting (G3 engine) extension"
                id="mw.turboshare.gandiLighting.name"
            />
        ),
        extensionId: 'gandiLighting',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/gandi-lighting.js`,
        collaborator: '白猫, kukemc',
        iconURL: gandiLightingIconURL,
        insetIconURL: gandiLightingInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Point, spot and sun lights with soft shadows. Blocks only in v1."
                description="Description of the Turbo-IDE Lighting (G3 engine) extension"
                id="mw.turboshare.gandiLighting.description"
            />
        ),
        tags: ['turboshare'],
        featured: true,
        incompatibleWithScratch: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Turbo-IDE Kamera v0.2"
                description="Name of the Turbo-IDE Kamera (G3 engine) extension"
                id="mw.turboshare.gandiKamera.name"
            />
        ),
        extensionId: 'GandiKamera',
        extensionURL: `${process.env.ROOT || '/'}static/turboshare-extensions/gandi-kamera.js`,
        collaborator: 'Shawn, DT',
        iconURL: gandiKameraIconURL,
        insetIconURL: gandiKameraIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Camera move, follow, zoom and bounds. Folder blocks will not match in Turbo-IDE."
                description="Description of the Turbo-IDE Kamera (G3 engine) extension"
                id="mw.turboshare.gandiKamera.description"
            />
        ),
        tags: ['turboshare'],
        featured: true,
        incompatibleWithScratch: true
    },

    // ── PenguinMod built-in extensions ────────────────────────────────────
    // These are built into the VM and load instantly — no URL prompt needed.

    // ── PM: Category Expansions ───────────────────────────────────────────
    {
        name: 'Motion Expansion',
        extensionId: 'pmMotionExpansion',
        iconURL: pmMotionExpansionIcon,
        description: 'Extra motion blocks: momentum, rotation speed, nudge and more.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Operators Expansion',
        extensionId: 'pmOperatorsExpansion',
        iconURL: pmOperatorsExpansionIcon,
        description: 'Extra operator blocks: advanced math, string utilities and comparisons.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Sensing Expansion',
        extensionId: 'pmSensingExpansion',
        iconURL: pmSensingExpansionIcon,
        description: 'Extra sensing blocks: regex, text detection, mobile check and more.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Controls Expansion',
        extensionId: 'pmControlsExpansion',
        iconURL: pmControlsExpansionIcon,
        description: 'Extra control blocks: async scripts, back-to-green-flag and more.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Events Expansion',
        extensionId: 'pmEventsExpansion',
        iconURL: pmEventsExpansionIcon,
        description: 'Extra event hat blocks: always loop, when anything changes and more.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Inline Blocks',
        extensionId: 'pmInlineBlocks',
        iconURL: pmInlineBlocksIcon,
        description: 'Define reusable inline function blocks inside your scripts.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },

    // ── PM: File & Storage ────────────────────────────────────────────────
    {
        name: 'Files',
        extensionId: 'twFiles',
        iconURL: twFilesIcon,
        description: 'Read and download files from the user\'s computer.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Files (legacy)',
        extensionId: 'jgFiles',
        iconURL: jgFilesIcon,
        description: 'Legacy file reading blocks (use Files instead for new projects).',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Easy Save',
        extensionId: 'jgEasySave',
        iconURL: jgEasySaveIcon,
        description: 'Save and load data to the user\'s browser storage with simple blocks.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Storage',
        extensionId: 'jgStorage',
        iconURL: jgStorageIcon,
        description: 'Store and retrieve persistent data across project runs.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },

    // ── PM: Networking & Web ──────────────────────────────────────────────
    {
        name: 'Website Requests',
        extensionId: 'jgWebsiteRequests',
        iconURL: jgWebsiteRequestsIcon,
        description: 'Fetch data from websites and APIs with GET and POST requests.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'IFrame',
        extensionId: 'jgIframe',
        iconURL: jgIframeIcon,
        description: 'Embed websites and HTML content inside your project.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },

    // ── PM: Data & Logic ──────────────────────────────────────────────────
    {
        name: 'JSON',
        extensionId: 'jgJSON',
        iconURL: jgJSONIcon,
        description: 'Read, write and manipulate JSON objects.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Scripts',
        extensionId: 'jgScripts',
        iconURL: jgScriptsIcon,
        description: 'Run script strings as Scratch code at runtime.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'JavaScript Runner',
        extensionId: 'jgJavascript',
        iconURL: jgJavascriptIcon,
        description: 'Execute JavaScript code from inside your Scratch project.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },

    // ── PM: Visuals & UI ──────────────────────────────────────────────────
    {
        name: 'Interfaces',
        extensionId: 'jgInterfaces',
        iconURL: jgInterfacesIcon,
        description: 'Create buttons, text inputs, sliders and other UI elements.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Tweening',
        extensionId: 'jgTween',
        iconURL: 'https://extensions.turbowarp.org/images/JeremyGamer13/tween.svg',
        description: 'Animate values smoothly between two targets using easing functions.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Animation',
        extensionId: 'jgAnimation',
        iconURL: jgAnimationIcon,
        description: 'Frame-based sprite animation helpers.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Canvas Effects',
        extensionId: 'theshovelCanvasEffects',
        iconURL: theshovelCanvasEffectsIcon,
        description: 'Apply pixel-level shader effects to the stage canvas.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Color Picker',
        extensionId: 'theshovelColorPicker',
        iconURL: theshovelColorPickerIcon,
        description: 'Open a native color picker and read the chosen color.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Custom Styles',
        extensionId: 'theshovelCustomStyles',
        iconURL: theshovelCustomStylesIcon,
        description: 'Inject CSS to style the editor and player UI.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Clipping & Blending',
        extensionId: 'xelttalivClippingBlending',
        iconURL: xelttalivClippingBlendingIcon,
        description: 'Clip sprites to shapes and set blend modes on the renderer.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Canvas Drawing (GSA)',
        extensionId: 'gsaCanvas',
        iconURL: gsaCanvasIcon,
        description: 'Draw directly onto a canvas overlay with shapes and paths.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },

    // ── PM: Runtime & System ─────────────────────────────────────────────
    {
        name: 'Runtime Controls',
        extensionId: 'jgRuntime',
        iconURL: jgRuntimeIcon,
        description: 'Read and change framerate, volume, stage screenshots and more.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Prism',
        extensionId: 'jgPrism',
        iconURL: jgPrismIcon,
        description: 'Convenience blocks for audio, screenshots, costume data URIs and more.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Permissions',
        extensionId: 'JgPermissionBlocks',
        iconURL: JgPermissionBlocksIcon,
        description: 'Request camera, microphone, clipboard and notification permissions.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Debugging',
        extensionId: 'jgDebugging',
        iconURL: jgDebuggingIcon,
        description: 'Log values to console, create breakpoints and inspect the runtime.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Multiple Timers',
        extensionId: 'jgTimers',
        iconURL: jgTimersIcon,
        description: 'Create and control multiple named timers independently.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Packager Applications',
        extensionId: 'jgPackagerApplications',
        iconURL: jgPackagerApplicationsIcon,
        description: 'Open file dialogs, check packager environment and control app window.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Extended Audio',
        extensionId: 'jgExtendedAudio',
        iconURL: jgExtendedAudioIcon,
        description: 'Play audio from URLs, control pitch, panning and multiple channels.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },

    // ── PM: Sprites & Physics ─────────────────────────────────────────────
    {
        name: 'Clone Communication',
        extensionId: 'jgClones',
        iconURL: jgClonesIcon,
        description: 'Send messages between clones and manage clone IDs.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Tailgating',
        extensionId: 'jgTailgating',
        iconURL: jgTailgatingIcon,
        description: 'Make sprites follow a path like an RPG-style character chain.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Pathfinding',
        extensionId: 'jgPathfinding',
        iconURL: jgPathfindingIcon,
        description: 'A* pathfinding on a grid for navigating sprites around obstacles.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: '3D Rendering',
        extensionId: 'jg3d',
        iconURL: jg3dIcon,
        description: 'Render a 3D scene with meshes, lights and camera inside your project.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },

    // ── PM: JW Extensions ────────────────────────────────────────────────
    {
        name: 'Unite (Core Extras)',
        extensionId: 'jwUnite',
        iconURL: jwUniteIcon,
        description: 'Extra blocks that should have been in Scratch: regex, lerp, advanced math and more.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'postLit',
        extensionId: 'jwPostLit',
        iconURL: penguinmodIcon,
        description: 'Post-literal value blocks: placeholders, labels and inline definitions.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Vector Type',
        extensionId: 'jwVector',
        iconURL: jwVectorIcon,
        description: 'A vector data type with math operations for 2D/3D coordinates.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Array Type',
        extensionId: 'jwArray',
        iconURL: jwArrayIcon,
        description: 'A typed array system with map, filter, reduce and sorting.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Targets (Sprite References)',
        extensionId: 'jwTargets',
        iconURL: jwTargetsIcon,
        description: 'Store and pass sprite references between blocks and scripts.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Physics Engine',
        extensionId: 'jwPsychic',
        iconURL: penguinmodIcon,
        description: 'Rigid-body 2D physics simulation using Matter.js.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Lambda Functions',
        extensionId: 'jwLambda',
        iconURL: jwLambdaIcon,
        description: 'First-class function blocks: define, pass and call lambdas.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Big Numbers',
        extensionId: 'jwNum',
        iconURL: jwNumIcon,
        description: 'Arbitrary-precision number arithmetic with omega-numeral support.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Color Utilities',
        extensionId: 'jwColor',
        iconURL: jwColorIcon,
        description: 'Convert, blend and manipulate colors in HSL, RGB and HEX.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Extra File Storage',
        extensionId: 'jwStorage',
        iconURL: penguinmodIcon,
        description: 'Store large binary or text data attached to the project.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Date Type',
        extensionId: 'jwDate',
        iconURL: penguinmodIcon,
        description: 'A date/time data type with arithmetic and formatting.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Scoped Variables',
        extensionId: 'jwScope',
        iconURL: jwScopeIcon,
        description: 'Block-scoped local variables that do not persist between calls.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'XML Processing',
        extensionId: 'jwXML',
        iconURL: jwXMLIcon,
        description: 'Parse, query and build XML documents.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Pointers',
        extensionId: 'jwPointer',
        iconURL: jwPointerIcon,
        description: 'Reference-type pointer blocks for passing values by reference.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Integer Type',
        extensionId: 'jwInt',
        iconURL: jwIntIcon,
        description: 'A strict integer type with bitwise operations.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },

    // ── PM: GSA / Community ───────────────────────────────────────────────
    {
        name: 'Color Utilities (GSA)',
        extensionId: 'gsaColorUtils',
        iconURL: jwColorIcon,
        description: 'Mix, convert and compare colors with utility blocks.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Temporary Variables (GSA)',
        extensionId: 'gsaTempVars',
        iconURL: gsaTempVarsIcon,
        description: 'Create variables that exist only during the current script run.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'LZ Compress',
        extensionId: 'theshovelLzString',
        iconURL: theshovelLzStringIcon,
        description: 'Compress and decompress strings with LZ-based algorithms.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Gamepad',
        extensionId: 'gamepadExtension',
        iconURL: gamepadExtensionIcon,
        description: 'Read gamepad buttons and axes from connected controllers.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Animated Text',
        extensionId: 'scratchLabAnimatedText',
        iconURL: scratchLabAnimatedTextIcon,
        description: 'Display animated text on the stage from Scratch Lab.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    {
        name: 'Scratch Authentication',
        extensionId: 'jgScratchAuthenticate',
        iconURL: jgScratchAuthenticateIcon,
        description: 'Log users in with their Scratch account via ScratchAuth.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: true
    },
    // ── Additional PM extensions (registered in VM, no dedicated icons) ─────────
    {
        name: 'Camera',
        extensionId: 'pmCamera',
        iconURL: pmCameraIcon,
        description: 'Camera control blocks for motion detection and video effects.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Nine Slices',
        extensionId: 'jgNineSlices',
        iconURL: penguinmodIcon,
        description: '9-slice scaling for UI panels and backgrounds.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Shaders',
        extensionId: 'jgShaders',
        iconURL: penguinmodIcon,
        description: 'Custom shader effects for sprites and stage.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Proto',
        extensionId: 'jwProto',
        iconURL: jwProtoIcon,
        description: 'Placeholder, label and definition blocks for prototyping.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Reflex',
        extensionId: 'jwReflex',
        iconURL: penguinmodIcon,
        description: 'Vector positioning and transformation blocks.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'XML',
        extensionId: 'jwXml',
        iconURL: jwXmlIcon,
        description: 'Parse, query and build XML documents.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Kylo Mask',
        extensionId: 'jwKylomask',
        iconURL: jwKylomaskIcon,
        description: 'Masking and clipping utilities.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Encrypt',
        extensionId: 'jwEncrypt',
        iconURL: penguinmodIcon,
        description: 'Encryption and decryption blocks.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Structs',
        extensionId: 'jwStructs',
        iconURL: jwStructsIcon,
        description: 'Structured data types for object-oriented programming.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Object Variables (GSA)',
        extensionId: 'gsaObjectVars',
        iconURL: gsaCanvasIcon,
        description: 'Object-oriented variable system with inheritance.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Profanity Filter',
        extensionId: 'theshovelProfanity',
        iconURL: penguinmodIcon,
        description: 'Detect and filter profanity in text.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'SharkPool Printing',
        extensionId: 'sharkpoolPrinting',
        iconURL: sharkpoolPrintingIcon,
        description: 'Print and logging utilities from SharkPool.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'SP JavaScript V2',
        extensionId: 'spJavascriptV2',
        iconURL: jgJavascriptIcon,
        description: 'Enhanced JavaScript execution blocks.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Odd Messages',
        extensionId: 'silvxrcatOddMessages',
        iconURL: silvxrcatOddMessagesIcon,
        description: 'Unusual message and broadcast blocks.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Game Utils',
        extensionId: 'gameUtils',
        iconURL: penguinmodIcon,
        description: 'General game development utility blocks.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Perlin Noise',
        extensionId: 'iygPerlinNoise',
        iconURL: iygPerlinNoiseIcon,
        description: 'Perlin noise generation for terrain and effects.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Temp Vars 2 (Lily)',
        extensionId: 'lilyTempVars2',
        iconURL: lilyTempVars2Icon,
        description: 'Alternative temporary variable implementation.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'LMS Utils Blocks',
        extensionId: 'lmsUtilsBlocks',
        iconURL: penguinmodIcon,
        description: 'Utility blocks from LMS.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Blockly 2 Math',
        extensionId: 'blockly2math',
        iconURL: penguinmodIcon,
        description: 'Blockly-style math blocks.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    // ── Remaining registered PM extensions ──────────────────────────────────
    {
        name: '3D VR',
        extensionId: 'jg3dVr',
        iconURL: jg3dVrIcon,
        description: 'Virtual reality support for 3D rendering.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'VR',
        extensionId: 'jgVr',
        iconURL: jgVrIcon,
        description: 'VR headset integration and controls.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    },
    {
        name: 'Pointers',
        extensionId: 'jwPointer',
        iconURL: jwPointerIcon,
        description: 'Reference-type pointer blocks for passing values by reference.',
        incompatibleWithScratch: true,
        tags: ['penguinmod'],
        featured: false
    }
];

export const galleryLoading = {
    name: (
        <FormattedMessage
            defaultMessage="More extensions from TurboWarp"
            description="Name of the extension library card that opens the TurboWarp extension gallery website"
            id="mw.extensionGallery.name"
        />
    ),
    href: 'https://extensions.turbowarp.org/',
    extensionId: 'gallery',
    iconURL: galleryIcon,
    description: (
        <FormattedMessage
            defaultMessage="Loading extensions from the TurboWarp extension gallery…"
            description="Appears while loading extension list from the TurboWarp extension gallery"
            id="mw.extensionGallery.loading"
        />
    ),
    tags: ['tw'],
    featured: true
};

export const galleryMore = {
    name: (
        <FormattedMessage
            defaultMessage="More extensions from TurboWarp"
            description="Name of the extension library card that opens the TurboWarp extension gallery website"
            id="mw.extensionGallery.name"
        />
    ),
    href: 'https://extensions.turbowarp.org/',
    extensionId: 'gallery',
    iconURL: galleryIcon,
    description: (
        <FormattedMessage
            // eslint-disable-next-line max-len
            defaultMessage="Opens the TurboWarp extension gallery website in a new tab. Its extensions are also listed under TurboWarp."
            description="Appears after the extension list from the TurboWarp gallery was loaded successfully"
            id="mw.extensionGallery.more"
        />
    ),
    tags: ['tw'],
    featured: true
};

export const galleryError = {
    name: (
        <FormattedMessage
            defaultMessage="More extensions from TurboWarp"
            description="Name of the extension library card that opens the TurboWarp extension gallery website"
            id="mw.extensionGallery.name"
        />
    ),
    href: 'https://extensions.turbowarp.org/',
    extensionId: 'gallery',
    iconURL: galleryIcon,
    description: (
        <FormattedMessage
            // eslint-disable-next-line max-len
            defaultMessage="The TurboWarp extension gallery could not be loaded. Select this card to browse it on extensions.turbowarp.org."
            description="Appears when an error occurred loading extension list from the TurboWarp extension gallery"
            id="mw.extensionGallery.error"
        />
    ),
    tags: ['tw'],
    featured: true
};
