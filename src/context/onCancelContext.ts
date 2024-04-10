import {createContext} from 'react';
import { AppointmentProps} from '../pages/Appointments';

export const onCancelContext = createContext((appointment: AppointmentProps) => { });