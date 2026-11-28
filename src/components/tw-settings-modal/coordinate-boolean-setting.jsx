import PropTypes from 'prop-types';
import React from 'react';
import {getSetting, setSetting} from '../../lib/mw-coordinate-settings';
import {BooleanSetting} from './setting.jsx';

class CoordinateBooleanSetting extends React.Component {
    constructor (props) {
        super(props);
        this.handleChange = this.handleChange.bind(this);
        this.state = {value: getSetting(props.settingId)};
    }
    handleChange (e) {
        const value = e.target.checked;
        setSetting(this.props.settingId, value);
        this.setState({value});
    }
    render () {
        return (
            <BooleanSetting
                value={this.state.value}
                onChange={this.handleChange}
                label={this.props.label}
                help={this.props.help}
            />
        );
    }
}

CoordinateBooleanSetting.propTypes = {
    settingId: PropTypes.string.isRequired,
    label: PropTypes.node.isRequired,
    help: PropTypes.node
};

export default CoordinateBooleanSetting;
