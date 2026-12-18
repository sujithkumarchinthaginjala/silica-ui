import React from 'react';
import { h } from 'vue';
import { FormControl } from '@angular/forms';
import { SilOtp, SilDialog } from 'silica-ui/react';
import { SilOtp as VueOtp } from 'silica-ui/vue';
import { SilOtpValueAccessor, SILICA_UI_DIRECTIVES } from 'silica-ui/angular';
import { SilOtp as OtpElement } from 'silica-ui';
import 'silica-ui/register/dialog';

const otp = document.createElement('sil-otp');
otp.label = 'Verification';
otp.helper = 'Six digits';
const element: OtpElement = otp;
const react = <><SilOtp label="Code" value="123456" /><SilDialog aria-label="Confirm"><h2>Confirm</h2></SilDialog></>;
const vue = h(VueOtp, { modelValue: '123456', label: 'Code' });
const angular = new FormControl('123456');
const accessors = SILICA_UI_DIRECTIVES;
const accessor: typeof SilOtpValueAccessor = SilOtpValueAccessor;
void [element, react, vue, angular, accessors, accessor];
